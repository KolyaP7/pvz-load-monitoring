package com.example.demo.OneC;

import com.example.demo.Demo.DemoNotifications;
import com.example.demo.Entities.Operations;
import com.example.demo.Entities.Pvz;
import com.example.demo.Entities.Regions;
import com.example.demo.Entities.Schedule;
import com.example.demo.Entities.User;
import com.example.demo.Repositories.OperationsRepository;
import com.example.demo.Repositories.PvzRepository;
import com.example.demo.Repositories.RegionsRepository;
import com.example.demo.Repositories.ScheduleRepository;
import com.example.demo.Repositories.UserRepository;
import com.fasterxml.jackson.annotation.JsonProperty;
import tools.jackson.databind.JsonNode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Loads the 1C master data into the local read model used by the existing UI.
 * The local database only holds a projection plus application-only notifications;
 * master records are read from 1C on every backend start.
 */
@Component
@ConditionalOnProperty(name = "onec.enabled", havingValue = "true")
public class OneCDataSync implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(OneCDataSync.class);
    private final OneCClient oneC;
    private final RegionsRepository regions;
    private final PvzRepository pvzRepository;
    private final ScheduleRepository schedules;
    private final OperationsRepository operations;
    private final UserRepository users;
    private final DemoNotifications demoNotifications;

    public OneCDataSync(OneCClient oneC, RegionsRepository regions, PvzRepository pvzRepository,
            ScheduleRepository schedules, OperationsRepository operations, UserRepository users,
            DemoNotifications demoNotifications) {
        this.oneC = oneC;
        this.regions = regions;
        this.pvzRepository = pvzRepository;
        this.schedules = schedules;
        this.operations = operations;
        this.users = users;
        this.demoNotifications = demoNotifications;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments arguments) {
        sync();
    }

    private void sync() {
        List<RegionRow> remoteRegions = oneC.getList("regions", RegionRow.class);
        List<PvzRow> remotePvz = oneC.getList("pvz", PvzRow.class);
        List<ScheduleRow> remoteSchedule = oneC.getList("schedule", ScheduleRow.class);
        List<UserRow> remoteUsers = oneC.getList("users", UserRow.class);
        List<OperationRow> remoteOperations = oneC.getList("operations", OperationRow.class);
        List<JsonNode> remoteErrors = oneC.getList("data_errors", JsonNode.class);

        if (remoteRegions.isEmpty() || remotePvz.isEmpty() || remoteUsers.isEmpty()) {
            throw new IllegalStateException("1C DataAPI is reachable, but regions, pvz or users is empty. "
                    + "Import demo data into 1C first (python tools/onec_import_demo.py).");
        }

        Map<Long, Regions> regionByRemoteId = new HashMap<>();
        for (RegionRow row : remoteRegions) {
            if (row.regionId() == null || row.name() == null || row.name().isBlank()) continue;
            Regions region = regions.findByExternalId(row.regionId())
                    .orElseGet(() -> new Regions(row.regionId(), row.name()));
            region.setName(row.name());
            regionByRemoteId.put(row.regionId(), regions.save(region));
        }

        Map<Long, Pvz> pointByRemoteId = new HashMap<>();
        for (PvzRow row : remotePvz) {
            Regions region = regionByRemoteId.get(row.regionId());
            if (row.pvzId() == null || region == null) continue;
            String code = String.valueOf(row.pvzId());
            Pvz point = pvzRepository.findByCode(code)
                    .orElseGet(() -> new Pvz(region, row.address(), String.valueOf(row.capacityPerHour()), code));
            point.updateFromOneC(region, row.address(), String.valueOf(row.capacityPerHour()));
            pointByRemoteId.put(row.pvzId(), pvzRepository.save(point));
        }

        syncOperations(remoteOperations, pointByRemoteId);
        syncSchedule(remoteSchedule, remoteOperations, pointByRemoteId);
        syncUsers(remoteUsers, regionByRemoteId, pointByRemoteId);

        log.info("1C synchronization complete: regions={}, pvz={}, schedule rules={}, operations={}, users={}, data errors={}",
                regionByRemoteId.size(), pointByRemoteId.size(), remoteSchedule.size(),
                remoteOperations.size(), remoteUsers.size(), remoteErrors.size());
    }

    private void syncOperations(List<OperationRow> rows, Map<Long, Pvz> points) {
        for (OperationRow row : rows) {
            Pvz point = points.get(row.pvzId());
            if (point == null || row.opId() == null || row.ts() == null || row.type() == null) continue;
            // op_id is the numeric source key used by the Java domain model.
            // external_id is retained in 1C for idempotent imports and may be textual.
            Long sourceId = row.opId();
            Operations operation = operations.findBySourceId(sourceId).orElse(null);
            String timestamp = normalizeTimestamp(row.ts());
            String type = row.type().toUpperCase(Locale.ROOT);
            if (operation == null) {
                operations.save(new Operations(point, timestamp, type, sourceId));
            } else {
                operation.updateFromOneC(point, timestamp, type);
            }
        }
    }

    private void syncSchedule(List<ScheduleRow> rows, List<OperationRow> operationRows, Map<Long, Pvz> points) {
        Map<Long, Map<Integer, ScheduleRow>> rules = new HashMap<>();
        for (ScheduleRow row : rows) {
            if (row.pvzId() == null || row.weekday() == null) continue;
            if (row.weekday() < 0 || row.weekday() > 6) continue;
            rules.computeIfAbsent(row.pvzId(), ignored -> new HashMap<>()).put(row.weekday(), row);
        }

        LocalDate first = operationRows.stream().map(OperationRow::ts).filter(value -> value != null)
                .map(OneCDataSync::timestampDate).filter(value -> value != null).min(Comparator.naturalOrder())
                .orElse(LocalDate.now().minusDays(7));
        LocalDate last = operationRows.stream().map(OperationRow::ts).filter(value -> value != null)
                .map(OneCDataSync::timestampDate).filter(value -> value != null).max(Comparator.naturalOrder())
                .orElse(LocalDate.now().plusDays(30));
        // Keep the period bounded in case a remote operation contains an erroneous date.
        if (last.isBefore(first)) last = first;
        if (first.plusYears(3).isBefore(last)) last = first.plusYears(3);

        for (var pointEntry : points.entrySet()) {
            Pvz point = pointEntry.getValue();
            Map<Integer, ScheduleRow> pointRules = rules.getOrDefault(pointEntry.getKey(), Map.of());
            for (LocalDate day = first; !day.isAfter(last); day = day.plusDays(1)) {
                int weekday = day.getDayOfWeek().getValue() % 7; // 1=Monday ... 0=Sunday
                ScheduleRow rule = pointRules.get(weekday);
                boolean closed = rule == null; // An omitted weekday in 1C means closed.
                String open = closed ? "" : normalizeTime(rule.openTime());
                String close = closed ? "" : normalizeTime(rule.closeTime());
                if (!closed && (open.isBlank() || close.isBlank() || close.compareTo(open) <= 0)) {
                    throw new IllegalStateException("Invalid opening hours in 1C schedule for PVZ "
                            + pointEntry.getKey() + " weekday " + weekday);
                }
                Schedule schedule = schedules.findByPvzAndWorkDate(point, day).orElse(null);
                if (schedule == null) schedule = new Schedule(point, open, close, day, closed);
                schedule.updateFromOneC(open, close, closed);
                schedules.save(schedule);
            }
        }
    }

    private void syncUsers(List<UserRow> rows, Map<Long, Regions> regionById, Map<Long, Pvz> points) {
        List<Pvz> allPoints = new ArrayList<>(points.values());
        for (UserRow row : rows) {
            if (row.login() == null || row.login().isBlank() || row.passwordHash() == null
                    || row.passwordHash().isBlank()) continue;
            String role = normalizeRole(row.role());
            Regions region = regionById.get(row.regionId());
            if (region == null && row.pvzId() != null && points.containsKey(row.pvzId())) {
                region = points.get(row.pvzId()).getRegion();
            }
            if (region == null) region = regionById.values().stream().findFirst().orElseThrow();

            Set<Pvz> access = new HashSet<>();
            if ("Операционный аналитик".equals(role)) {
                access.addAll(allPoints);
            } else if ("Супервайзер региона".equals(role)) {
                Regions accessRegion = region;
                allPoints.stream().filter(point -> point.getRegion().getId().equals(accessRegion.getId()))
                        .forEach(access::add);
            } else if (row.pvzId() != null && points.containsKey(row.pvzId())) {
                access.add(points.get(row.pvzId()));
            }

            User user = users.findByLogin(row.login()).orElse(null);
            if (user == null) {
                user = new User(access, region, row.login(), row.passwordHash(), role,
                        row.login(), "", row.login() + "@local.invalid");
            } else {
                user.updateFromOneC(access, region, row.passwordHash(), role,
                        row.login(), "", row.login() + "@local.invalid");
            }
            user = users.save(user);
            demoNotifications.seed(user);
        }
    }

    private static String normalizeRole(String role) {
        if (role == null) return "Оператор ПВЗ";
        return switch (role.toLowerCase(Locale.ROOT)) {
            case "analyst", "аналитик", "операционный аналитик" -> "Операционный аналитик";
            case "supervisor", "супервайзер", "супервайзер региона" -> "Супервайзер региона";
            default -> "Оператор ПВЗ";
        };
    }

    private static String normalizeTimestamp(String value) {
        try {
            return OffsetDateTime.parse(value).toLocalDateTime().toString();
        } catch (DateTimeParseException ignored) {
            try {
                return LocalDateTime.parse(value).toString();
            } catch (DateTimeParseException exception) {
                return value;
            }
        }
    }

    private static LocalDate timestampDate(String value) {
        try {
            return OffsetDateTime.parse(value).toLocalDate();
        } catch (DateTimeParseException ignored) {
            try {
                return LocalDateTime.parse(value).toLocalDate();
            } catch (DateTimeParseException exception) {
                return null;
            }
        }
    }

    private static String normalizeTime(String value) {
        if (value == null || value.isBlank()) return "";
        return value.length() == 5 ? value + ":00" : value;
    }

    private record RegionRow(@JsonProperty("region_id") Long regionId, String name) {}
    private record PvzRow(@JsonProperty("pvz_id") Long pvzId, String address,
            @JsonProperty("capacity_per_hour") Integer capacityPerHour,
            @JsonProperty("region_id") Long regionId) {}
    private record ScheduleRow(@JsonProperty("pvz_id") Long pvzId, Integer weekday,
            @JsonProperty("open_time") String openTime,
            @JsonProperty("close_time") String closeTime) {}
    private record UserRow(@JsonProperty("user_id") Long userId, String login,
            @JsonProperty("password_hash") String passwordHash, String role,
            @JsonProperty("pvz_id") Long pvzId,
            @JsonProperty("region_id") Long regionId) {}
    private record OperationRow(@JsonProperty("op_id") Long opId,
            @JsonProperty("external_id") String externalId,
            @JsonProperty("pvz_id") Long pvzId, String ts, String type) {}
}
