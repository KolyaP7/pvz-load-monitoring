package com.example.demo;

import com.example.demo.Auth.AuthController;
import com.example.demo.Auth.LoginResponse;
import com.example.demo.Csv.CsvFile;
import com.example.demo.Csv.CsvImportService.Preview;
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
import jakarta.persistence.EntityManager;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:csv-test", "spring.jpa.hibernate.ddl-auto=create-drop",
        "app.demo-data.enabled=false", "onec.enabled=false"
})
@Transactional
class CsvImportTests {
    private static final String HEADER = "operation_id,pvz_id,timestamp,type\r\n";
    private static final String ROW = "301,123,2026-11-17T10:15:00+03:00,OUT\r\n";
    private final MockHttpServletRequest request = new MockHttpServletRequest();

    @Autowired AuthController api;
    @Autowired EntityManager em;
    @Autowired UserRepository users;
    @Autowired RegionsRepository regions;
    @Autowired PvzRepository points;
    @Autowired ScheduleRepository schedules;
    @Autowired OperationsRepository operations;

    @BeforeEach
    void setUp() {
        var region = regions.save(new Regions(1L, "Москва"));
        var first = points.save(new Pvz(region, "Улица 1", "25", "123"));
        var other = points.save(new Pvz(region, "Улица 2", "30", "124"));
        var user = users.save(new User(Set.of(first), region, "tester", "not-a-password",
                "Оператор ПВЗ", "Тест", "Тест", "test@example.invalid"));
        request.getSession().setAttribute("userId", user.getId());
        schedules.save(new Schedule(first, "09:00", "21:00", LocalDate.parse("2026-11-17"), false));
        operations.save(new Operations(first, "2026-11-17T11:00:00", "IN", 101L));
        operations.save(new Operations(other, "2026-11-17T11:00:00", "IN", 201L));
        em.flush();
        em.clear();
    }

    private MockMultipartFile file(String text) {
        return new MockMultipartFile("file", "test.csv", "text/csv", text.getBytes(StandardCharsets.UTF_8));
    }

    private Preview preview(String kind, String text) {
        return (Preview) api.importCsv(kind, file(text), null, request);
    }

    private LoginResponse replace(String kind, String text) {
        var plan = preview(kind, text);
        return (LoginResponse) api.importCsv(kind, file(text), plan.token(), request);
    }

    @Test
    void requiresLogin() {
        var error = assertThrows(ResponseStatusException.class,
                () -> api.importCsv("operations", file(HEADER + ROW), null, new MockHttpServletRequest()));
        assertEquals(401, error.getStatusCode().value());
    }

    @Test
    void previewDoesNotWriteAndReimportDoesNotDuplicateOrChangeOtherPoints() {
        var plan = preview("operations", HEADER + ROW);
        assertEquals(1, plan.before());
        assertEquals(1, plan.after());
        assertTrue(operations.findBySourceId(101L).isPresent());
        assertTrue(operations.findBySourceId(301L).isEmpty());
        replace("operations", HEADER + ROW);
        em.clear();
        var result = replace("operations", HEADER + ROW);
        em.clear();
        assertEquals(1, result.operations().size());
        assertEquals(301L, result.operations().getFirst().sourceId());
        assertTrue(operations.findBySourceId(201L).isPresent());
        assertEquals(2, operations.count());
        assertThrows(CsvFile.Invalid.class, () -> api.importCsv("operations", file(HEADER + ROW), plan.token(), request));
    }

    @Test
    void rejectsMalformedFilesDuplicatesAndOutOfScopeRecords() {
        for (String text : new String[] {HEADER, "wrong,header\n" + ROW, HEADER + ROW + ROW,
                HEADER + ROW.replace("OUT", "other"), HEADER + ROW.replace("10:15", "01:15"),
                HEADER + ROW.replace("123", "124"), HEADER + ROW.replace("301", "201")}) {
            assertThrows(CsvFile.Invalid.class, () -> preview("operations", text));
        }
        assertEquals(2, operations.count());
        assertTrue(operations.findBySourceId(101L).isPresent());
    }

    @Test
    void acceptsQuotedAddressesBomAndClosedDays() {
        var info = replace("pvz", "\uFEFFpvz_id;region_id;region_name;address;capacity_per_hour\r\n"
                + "123;1;Москва;\"Адрес, дом 1; корпус 2\";50\r\n");
        assertEquals("Адрес, дом 1; корпус 2", info.pvz().getFirst().address());
        assertEquals("50", info.pvz().getFirst().capacityPerHour());
        var result = replace("schedule", "pvz_id,date,open_time,close_time,is_closed\n123,2026-11-17,,,1\n");
        assertEquals(1, result.schedule().size());
        assertTrue(result.schedule().getFirst().closed());
        assertThrows(CsvFile.Invalid.class, () -> preview("operations", HEADER + ROW));
    }

    private static final String SCHEDULE = "pvz_id,date,weekday,open_time,close_time,is_closed\n";

    private void rejected(String kind, String text, String expected) {
        var error = assertThrows(CsvFile.Invalid.class, () -> preview(kind, text));
        assertTrue(error.getMessage().contains(expected), error.getMessage());
    }

    @Test
    void unknownAndInaccessiblePointsAreRejectedForEveryFileType() {
        for (String id : new String[] {"999", "124"}) {
            rejected("operations", HEADER + ROW.replace("123", id), "не существует или недоступен");
            rejected("schedule", SCHEDULE + id + ",2026-11-17,1,09:00,21:00,0", "не существует или недоступен");
            rejected("pvz", "pvz_id,region_id,region_name,address,capacity_per_hour\n"
                    + id + ",1,Москва,Тест,45", "не существует или недоступен");
        }
    }

    @Test
    void weekdayMustBeAnIntegerFromMondayZeroToSundaySixAndMatchDate() {
        for (String weekday : new String[] {"-1", "7", "1.5", "пн", ""}) {
            rejected("schedule", SCHEDULE + "123,2026-11-17," + weekday + ",09:00,21:00,0", "от 0");
        }
        rejected("schedule", SCHEDULE + "123,2026-11-17,0,09:00,21:00,0", "не совпадает");
        rejected("schedule", SCHEDULE + "123,2026-11-22,7,,,1", "от 0");
        var result = replace("schedule", SCHEDULE + "123,2026-11-16,0,08:00,20:00,0\n123,2026-11-22,6,,,1");
        assertEquals(2, result.schedule().size());
        assertTrue(result.schedule().stream().anyMatch(day -> day.date().getDayOfWeek().getValue() == 7 && day.closed()));
    }

    @Test
    void hoursMustBeValidAndStrictlyIncreasingExceptForDaysOff() {
        rejected("schedule", SCHEDULE + "123,2026-11-17,1,09:00,09:00,0", "раньше");
        rejected("schedule", SCHEDULE + "123,2026-11-17,1,21:00,09:00,0", "раньше");
        rejected("schedule", SCHEDULE + "123,2026-11-17,1,09:00,24:00,0", "close_time");
        rejected("schedule", SCHEDULE + "123,2026-11-17,1,09:60,21:00,0", "open_time");
        rejected("schedule", SCHEDULE + "123,2026-11-17,1,09:00,21:00,1", "выходного");
        assertEquals(1, preview("schedule", "pvz_id,date,open_time,close_time,is_closed\n123,2026-11-17,09:00,09:01,0").after());
    }

    @Test
    void onlyRecognisedOperationTypesAreAccepted() {
        rejected("operations", HEADER + ROW.replace("OUT", "UNKNOWN"), "тип операции");
        rejected("operations", HEADER + ROW.replace("OUT", ""), "тип операции");
        var result = replace("operations", HEADER + ROW.replace("OUT", "in")
                + ROW.replace("301", "302") + ROW.replace("301", "303").replace("OUT", "return"));
        assertEquals(Set.of("IN", "OUT", "RETURN"), Set.copyOf(result.operations().stream().map(LoginResponse.Operation::type).toList()));
    }

    @Test
    void openingIsInclusiveAndClosingExclusiveInLocalTime() {
        for (String time : new String[] {"09:00:00+03:00", "20:59:59.999+03:00", "06:00:00Z", "09:00"}) {
            assertEquals(1, preview("operations", HEADER + ROW.replace("10:15:00+03:00", time)).after());
        }
        for (String time : new String[] {"08:59:59+03:00", "21:00:00+03:00", "23:15:00", "18:00:00Z"}) {
            rejected("operations", HEADER + ROW.replace("10:15:00+03:00", time), "вне рабочего времени");
        }
        var result = replace("operations", HEADER + ROW.replace("10:15:00+03:00", "06:00:00Z"));
        assertEquals("2026-11-17T09:00:00+03:00", result.operations().getFirst().timestamp());
    }

    @Test
    void missingDayIsNotConfusedWithDayOffOrSameWeekdayInAnotherWeek() {
        rejected("operations", HEADER + ROW.replace("11-17", "11-24"), "нет расписания");
        rejected("operations", HEADER + ROW.replace("10:15:00+03:00", "22:01:00Z"), "2026-11-18");
        replace("schedule", SCHEDULE + "123,2026-11-17,1,,,1");
        rejected("operations", HEADER + ROW, "выходной");
    }

    @Test
    void mixedFileReportsOriginalLineNumbersAndLeavesDataIntact() {
        String mixed = HEADER + ROW + "\n" + ROW.replace("123", "999")
                + ROW.replace("301", "302").replace("OUT", "ABC")
                + ROW.replace("301", "303").replace("10:15", "21:00")
                + ROW.replace("301", "304").replace("11-17", "11-18");
        var error = assertThrows(CsvFile.Invalid.class, () -> preview("operations", mixed));
        assertEquals(4, error.details().size());
        for (int i = 0; i < 4; i++) {
            assertTrue(error.details().get(i).startsWith("Строка " + (i + 4) + " —"), error.details().toString());
        }
        assertTrue(operations.findBySourceId(101L).isPresent());
        assertTrue(operations.findBySourceId(301L).isEmpty());
    }
}
