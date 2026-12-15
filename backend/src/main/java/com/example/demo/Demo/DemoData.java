package com.example.demo.Demo;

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
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnProperty(name = "app.demo-data.enabled", havingValue = "true")
public class DemoData implements ApplicationRunner {
    private final UserRepository users;
    private final RegionsRepository regions;
    private final PvzRepository pickupPoints;
    private final ScheduleRepository schedules;
    private final OperationsRepository operations;
    private final DemoNotifications demoNotifications;

    public DemoData(UserRepository users, RegionsRepository regions, PvzRepository pickupPoints,
                    ScheduleRepository schedules, OperationsRepository operations,
                    DemoNotifications demoNotifications) {
        this.users = users;
        this.regions = regions;
        this.pickupPoints = pickupPoints;
        this.schedules = schedules;
        this.operations = operations;
        this.demoNotifications = demoNotifications;
    }

    @Override
    @Transactional(rollbackFor = IOException.class)
    public void run(ApplicationArguments arguments) throws IOException {
        var accounts = rows("Users");
        var missingAccounts = accounts.stream()
                .filter(account -> users.findByLogin(account[0]).isEmpty())
                .toList();
        Map<String, Pvz> pointByCode = new HashMap<>();
        var analyst = users.findByLogin(accounts.getFirst()[0]);
        if (analyst.isPresent()) {
            for (Pvz point : analyst.get().getPickupPoints()) {
                pointByCode.put(point.getCode(), point);
            }
        } else {
            seedPickupPoints(pointByCode);
            // Do not repopulate operations removed by a confirmed CSV replacement.
            addLoadExpansion(pointByCode);
        }

        var fixturePoints = rows("PvzInformation");
        for (String[] account : missingAccounts) {
            var assignedPoints = new HashSet<Pvz>();
            for (String code : account[7].split("\\|")) {
                Pvz point = pointByCode.get(code);
                if (point == null) {
                    throw new IllegalStateException("Missing demo pickup point " + code);
                }
                assignedPoints.add(point);
            }
            Regions region = fixturePoints.stream()
                    .filter(row -> row[1].equals(account[6]))
                    .map(row -> pointByCode.get(row[0]))
                    .filter(Objects::nonNull)
                    .map(Pvz::getRegion)
                    .findFirst().orElseThrow();
            users.save(new User(assignedPoints, region, account[0], account[1],
                    account[2], account[3], account[4], account[5]));
        }
        for (String[] account : accounts) {
            demoNotifications.seed(users.findByLogin(account[0]).orElseThrow());
        }
    }

    private void seedPickupPoints(Map<String, Pvz> pointByCode) throws IOException {
        Map<String, Regions> regionByCode = new HashMap<>();
        for (String[] row : rows("PvzInformation")) {
            Regions region = regionByCode.computeIfAbsent(row[1], code -> regions.save(new Regions(row[2])));
            pointByCode.put(row[0], pickupPoints.save(new Pvz(region, row[3], row[4], row[0])));
        }

        schedules.saveAll(rows("Schedule").stream()
                .map(row -> new Schedule(pointByCode.get(row[0]), row[2], row[3],
                        LocalDate.parse(row[1]), "1".equals(row[4])))
                .toList());
        operations.saveAll(rows("Operations").stream()
                .map(row -> new Operations(pointByCode.get(row[1]), row[2], row[3], Long.valueOf(row[0])))
                .toList());
    }

    private void addLoadExpansion(Map<String, Pvz> pointByCode) throws IOException {
        var expansion = rows("OperationsLoadExpansion");
        Long firstId = Long.valueOf(expansion.getFirst()[0]);
        Long lastId = Long.valueOf(expansion.getLast()[0]);
        var existingIds = new HashSet<>(operations.findSourceIdsBetween(firstId, lastId));
        operations.saveAll(expansion.stream()
                .filter(row -> !existingIds.contains(Long.valueOf(row[0])))
                .map(row -> new Operations(pointByCode.get(row[1]), row[2], row[3], Long.valueOf(row[0])))
                .toList());
    }

    private List<String[]> rows(String name) throws IOException {
        var resource = new ClassPathResource("demo/" + name + ".tsv");
        try (var reader = new BufferedReader(new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {
            return reader.lines().skip(1).map(line -> line.split("\\t", -1)).toList();
        }
    }
}
