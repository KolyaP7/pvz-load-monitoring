package com.example.demo.Csv;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.function.Consumer;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.apache.commons.csv.DuplicateHeaderMode;
import org.springframework.web.multipart.MultipartFile;

public final class CsvFile {
    private static final int MAX_ERRORS_SHOWN = 20;

    public static class Invalid extends RuntimeException {
        private final List<String> details;

        Invalid(String message) { this(message, List.of()); }

        private Invalid(String message, List<String> details) {
            super(message);
            this.details = List.copyOf(details);
        }

        public List<String> details() { return details; }
    }

    static String read(MultipartFile file) {
        String name = file.getOriginalFilename();
        if (name == null || !name.toLowerCase(Locale.ROOT).endsWith(".csv")) {
            throw new Invalid("Выберите файл с расширением .csv.");
        }
        try {
            String text = StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(file.getBytes())).toString();
            return text.startsWith("\uFEFF") ? text.substring(1) : text;
        } catch (CharacterCodingException ex) {
            throw new Invalid("Сохраните CSV в кодировке UTF-8.");
        } catch (IOException ex) {
            throw new Invalid("Не удалось прочитать файл.");
        }
    }

    static List<CSVRecord> parse(String text, List<String> columns) {
        if (text.isBlank()) throw new Invalid("Файл пуст.");
        char delimiter = text.lines().findFirst().orElse("").contains(";") ? ';' : ',';
        var format = CSVFormat.DEFAULT.builder().setDelimiter(delimiter).setTrim(true)
                .setHeader().setDuplicateHeaderMode(DuplicateHeaderMode.DISALLOW)
                .setIgnoreEmptyLines(false).get();
        var result = new ArrayList<CSVRecord>();
        long line = 1;
        try (var parser = CSVParser.parse(text, format)) {
            var header = parser.getHeaderNames();
            // The original dated schedule template did not include weekday.
            var expected = header.contains("weekday") ? columns : columns.stream()
                    .filter(name -> !name.equals("weekday")).toList();
            if (header.size() != expected.size() || !header.containsAll(expected)) {
                throw new Invalid("Проверьте заголовок CSV. Ожидаются столбцы " + String.join(", ", columns) + ".");
            }
            line = parser.getCurrentLineNumber() + 1;
            for (CSVRecord row : parser) {
                line = parser.getCurrentLineNumber() + 1;
                if (row.size() == 1 && row.get(0).isBlank()) continue;
                if (!row.isConsistent()) throw invalid(row, "неверное количество столбцов.");
                for (String value : row) {
                    if (value.length() > 255 || value.chars().anyMatch(Character::isISOControl)) {
                        throw invalid(row, "слишком длинное значение или недопустимый символ.");
                    }
                }
                result.add(row);
            }
            if (result.isEmpty()) throw new Invalid("После заголовка нет данных.");
            return result;
        } catch (IllegalArgumentException ex) {
            throw new Invalid("Проверьте заголовок CSV. Названия столбцов должны быть непустыми и уникальными.");
        } catch (IOException | UncheckedIOException ex) {
            throw new Invalid("Ошибка CSV около строки " + line + ". Проверьте кавычки и разделители.");
        }
    }

    // Validate the entire file before any deletion. Bound the size of the response for large imports.
    static void validateRows(List<CSVRecord> rows, Consumer<CSVRecord> check) {
        var errors = new ArrayList<String>();
        int count = 0;
        for (var row : rows) {
            try {
                check.accept(row);
            } catch (Invalid error) {
                count++;
                if (errors.size() < MAX_ERRORS_SHOWN) errors.add(error.getMessage());
            }
        }
        if (count == 1) throw new Invalid(errors.getFirst());
        if (count > 1) {
            String summary = "Строк с ошибками — " + count + ".";
            if (count > errors.size()) summary += " Показаны первые " + errors.size() + ".";
            throw new Invalid(summary, errors);
        }
    }

    static Invalid invalid(CSVRecord row, String message) {
        // Commons CSV numbers the data rows starting at 1, excluding the header.
        return new Invalid("Строка " + (row.getRecordNumber() + 1) + " — " + message);
    }
}
