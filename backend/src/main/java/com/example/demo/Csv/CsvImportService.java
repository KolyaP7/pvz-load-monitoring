package com.example.demo.Csv;

import com.example.demo.Entities.Operations;
import com.example.demo.Entities.Pvz;
import com.example.demo.Entities.Schedule;
import com.example.demo.Entities.User;
import com.example.demo.Repositories.OperationsRepository;
import com.example.demo.Repositories.ScheduleRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;
import org.apache.commons.csv.CSVRecord;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import static com.example.demo.Csv.CsvFile.invalid;

@Service
public class CsvImportService {
    private static final ZoneOffset LOCAL_OFFSET = ZoneOffset.ofHours(3);
    private static final Set<String> OPERATION_TYPES = Set.of("IN", "OUT", "RETURN");
    private static final Map<String, List<String>> COLUMNS = Map.of(
            "schedule", List.of("pvz_id", "date", "weekday", "open_time", "close_time", "is_closed"),
            "pvz", List.of("pvz_id", "region_id", "region_name", "address", "capacity_per_hour"),
            "operations", List.of("operation_id", "pvz_id", "timestamp", "type"));
    private final OperationsRepository operations;
    private final ScheduleRepository schedules;
    private final EntityManager em;
    private final boolean fromOneC;

    public CsvImportService(OperationsRepository operations, ScheduleRepository schedules, EntityManager em,
                            @Value("${onec.enabled:false}") boolean fromOneC) {
        this.operations = operations;
        this.schedules = schedules;
        this.em = em;
        this.fromOneC = fromOneC;
    }

    public record Preview(List<String> codes, long before, int after, String token) {}
    private record Day(Pvz point, LocalDate date) {}
    private record Details(Pvz point, String address, String capacity) {}

    // Called in the controller transaction. Preview never writes. Confirmation rechecks the same
    // file, permissions and revisions while holding the affected points in a consistent order.
    public Preview process(User user, String kind, MultipartFile file, String confirmation) {
        if (fromOneC) throw new CsvFile.Invalid("Данные загружаются из 1С. Измените их в 1С.");
        if (!COLUMNS.containsKey(kind)) throw new CsvFile.Invalid("Неизвестный тип данных.");
        String text = CsvFile.read(file);
        Map<String, Pvz> allowed = new HashMap<>();
        for (Pvz p : user.getPickupPoints()) {
            allowed.put(p.getCode() == null ? p.getId().toString() : p.getCode(), p);
        }
        var affected = new TreeMap<String, Pvz>();
        var rows = CsvFile.parse(text, COLUMNS.get(kind));
        for (var row : rows) {
            String code = row.get("pvz_id");
            if (allowed.containsKey(code)) affected.put(code, allowed.get(code));
        }
        var points = List.copyOf(affected.values());
        if (confirmation != null) {
            for (Pvz p : points) em.refresh(p, LockModeType.PESSIMISTIC_WRITE);
        }
        String token = token(user, kind, text, points);
        if (confirmation != null && !token.equals(confirmation)) {
            throw new CsvFile.Invalid("Файл или данные ПВЗ изменились. Выберите файл заново.");
        }
        boolean save = confirmation != null;
        long before = switch (kind) {
            case "operations" -> operations(rows, affected, points, save);
            case "schedule" -> schedule(rows, affected, points, save);
            default -> details(rows, affected, save);
        };
        if (save) {
            String revision = UUID.randomUUID().toString();
            points.forEach(p -> p.setImportRevision(revision));
            em.flush();
        }
        return new Preview(List.copyOf(affected.keySet()), before, rows.size(), token);
    }

    private static Pvz point(CSVRecord row, Map<String, Pvz> byCode) {
        String code = row.get("pvz_id");
        if (code.isBlank()) throw invalid(row, "укажите ID ПВЗ в столбце pvz_id.");
        Pvz point = byCode.get(code);
        if (point == null) throw invalid(row, "ПВЗ «" + code + "» не существует или недоступен.");
        return point;
    }

    private static OffsetDateTime operationTime(CSVRecord row) {
        String timestamp = row.get("timestamp").replace(' ', 'T');
        try {
            // The schedule and the dashboard use the local time of the pickup point (UTC+3).
            var parsed = DateTimeFormatter.ISO_DATE_TIME.parseBest(timestamp, OffsetDateTime::from, LocalDateTime::from);
            OffsetDateTime local = parsed instanceof OffsetDateTime zoned
                    ? zoned.withOffsetSameInstant(LOCAL_OFFSET)
                    : ((LocalDateTime) parsed).atOffset(LOCAL_OFFSET);
            if (local.getYear() > 0 && local.getYear() <= 9999) return local;
        } catch (DateTimeException ignored) {
            // Report the same validation message for invalid dates, times and offsets.
        }
        throw invalid(row, "укажите дату и время, например 2026-11-17T09:05:07+03:00.");
    }

    private long operations(List<CSVRecord> rows, Map<String, Pvz> byCode, List<Pvz> points, boolean save) {
        Map<Day, Schedule> hours = new HashMap<>();
        if (!points.isEmpty()) {
            for (Schedule day : schedules.findByPvzIn(points)) {
                hours.put(new Day(day.getPvz(), day.getWorkDate()), day);
            }
        }
        var ids = new HashSet<Long>();
        var incoming = new ArrayList<Operations>();
        CsvFile.validateRows(rows, row -> {
            Pvz p = point(row, byCode);
            long id = number(row, "operation_id", 9_007_199_254_740_991L);
            if (!ids.add(id)) throw invalid(row, "повторяется operation_id " + id + ".");
            String type = row.get("type").toUpperCase(Locale.ROOT);
            if (!OPERATION_TYPES.contains(type)) {
                throw invalid(row, "неверный тип операции. Допустимы IN, OUT и RETURN.");
            }
            OffsetDateTime time = operationTime(row);
            LocalDate date = time.toLocalDate();
            Schedule day = hours.get(new Day(p, date));
            String code = row.get("pvz_id");
            if (day == null) throw invalid(row, "у ПВЗ " + code + " нет расписания на " + date + ".");
            if (day.isClosed()) throw invalid(row, "ПВЗ " + code + " закрыт " + date + ". Это выходной день.");
            LocalTime local = time.toLocalTime();
            if (local.isBefore(LocalTime.parse(day.getOpen_time())) || !local.isBefore(LocalTime.parse(day.getClose_time()))) {
                throw invalid(row, "операция в " + local + " вне рабочего времени ПВЗ " + code + " за " + date
                        + ". Допустимо с " + day.getOpen_time() + " до " + day.getClose_time() + " (не включая закрытие).");
            }
            incoming.add(new Operations(p, time.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME), type, id));
        });
        // A source ID is unique across all points, including those outside the replacement.
        var keys = List.copyOf(ids);
        for (int i = 0; i < keys.size(); i += 1000) {
            if (operations.hasConflicts(keys.subList(i, Math.min(i + 1000, keys.size())), points)) {
                throw new CsvFile.Invalid("Один из operation_id уже занят другим ПВЗ. Проверьте идентификаторы.");
            }
        }
        long before = operations.countByPvzIn(points);
        if (save) {
            operations.deleteForPoints(points);
            operations.saveAll(incoming);
        }
        return before;
    }

    private static LocalDate scheduleDate(CSVRecord row) {
        LocalDate date;
        try {
            date = LocalDate.parse(row.get("date"));
        } catch (DateTimeParseException ex) {
            throw invalid(row, "укажите дату в формате ГГГГ-ММ-ДД.");
        }
        if (row.isMapped("weekday")) {
            String weekday = row.get("weekday");
            if (!weekday.matches("[0-6]")) {
                throw invalid(row, "weekday должен быть целым числом от 0 (понедельник) до 6 (воскресенье).");
            }
            int expected = date.getDayOfWeek().getValue() - 1;
            if (Integer.parseInt(weekday) != expected) {
                throw invalid(row, "weekday не совпадает с датой " + date + ". Для этой даты укажите " + expected + ".");
            }
        }
        return date;
    }

    private static LocalTime scheduleTime(CSVRecord row, String column) {
        String value = row.get(column);
        try {
            if (value.matches("[0-9]{2}:[0-9]{2}")) return LocalTime.parse(value);
        } catch (DateTimeParseException ignored) {
            // The input has the right shape but is not a valid clock time.
        }
        throw invalid(row, "укажите " + column + " в формате ЧЧ:ММ, от 00:00 до 23:59.");
    }

    private long schedule(List<CSVRecord> rows, Map<String, Pvz> byCode, List<Pvz> points, boolean save) {
        var days = new HashSet<Day>();
        var incoming = new ArrayList<Schedule>();
        CsvFile.validateRows(rows, row -> {
            Pvz p = point(row, byCode);
            LocalDate date = scheduleDate(row);
            boolean closed = switch (row.get("is_closed").toLowerCase(Locale.ROOT)) {
                case "1", "true" -> true;
                case "0", "false" -> false;
                default -> throw invalid(row, "в is_closed укажите 0 или 1.");
            };
            String open = row.get("open_time");
            String close = row.get("close_time");
            if (closed) {
                if (!open.isEmpty() || !close.isEmpty()) throw invalid(row, "для выходного оставьте время работы пустым.");
            } else if (!scheduleTime(row, "open_time").isBefore(scheduleTime(row, "close_time"))) {
                throw invalid(row, "время открытия (open_time) должно быть раньше времени закрытия (close_time).");
            }
            if (!days.add(new Day(p, date))) throw invalid(row, "повторяется дата для одного ПВЗ.");
            incoming.add(new Schedule(p, open, close, date, closed));
        });
        long before = schedules.countByPvzIn(points);
        if (save) {
            schedules.deleteForPoints(points);
            schedules.saveAll(incoming);
        }
        return before;
    }

    private long details(List<CSVRecord> rows, Map<String, Pvz> byCode, boolean save) {
        var incoming = new HashMap<Pvz, Details>();
        CsvFile.validateRows(rows, row -> {
            Pvz p = point(row, byCode);
            if (incoming.containsKey(p)) throw invalid(row, "повторяется ID ПВЗ.");
            var region = p.getRegion();
            Long regionId = region.getExternalId() == null ? region.getId() : region.getExternalId();
            if (!regionId.toString().equals(row.get("region_id")) || !region.getName().equalsIgnoreCase(row.get("region_name"))) {
                throw invalid(row, "регион не совпадает с регионом ПВЗ " + row.get("pvz_id") + ".");
            }
            if (row.get("address").isBlank()) throw invalid(row, "укажите адрес ПВЗ.");
            long capacity = number(row, "capacity_per_hour", Integer.MAX_VALUE);
            incoming.put(p, new Details(p, row.get("address"), Long.toString(capacity)));
        });
        if (save) {
            for (var item : incoming.values()) item.point.updateDetails(item.address, item.capacity);
        }
        return incoming.size();
    }

    private static long number(CSVRecord row, String column, long max) {
        try {
            long value = Long.parseLong(row.get(column));
            if (value > 0 && value <= max) return value;
        } catch (NumberFormatException ignored) {
            // Report a single, localized validation error for this field.
        }
        throw invalid(row, "в " + column + " нужно целое число от 1 до " + max + ".");
    }

    private static String token(User user, String kind, String text, List<Pvz> points) {
        try {
            var hash = MessageDigest.getInstance("SHA-256");
            hash.update((user.getId() + ":" + kind + ":").getBytes(StandardCharsets.UTF_8));
            for (Pvz point : points) {
                hash.update((point.getId() + ":" + point.getImportRevision() + ":").getBytes(StandardCharsets.UTF_8));
            }
            return HexFormat.of().formatHex(hash.digest(text.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }
}
