package com.example.demo.Auth;

import java.time.LocalDate;
import java.util.List;

public record LoginResponse(
        Profile user, List<Operation> operations, List<Notice> notifications,
        List<PickupPoint> pvz, List<WorkDay> schedule, List<Region> regions
) {
    public record Profile(Long id, String login, String name, String lastName,
                          String email, String role, Long regionId) {}
    public record Operation(Long id, Long sourceId, Long pvzId, String timestamp, String type) {}
    public record Notice(Long id, String type, String level, String title, String text, String occurredAt,
                         String createdAt, String readAt, String details) {}
    public record PickupPoint(Long id, String code, Long regionId, String address, String capacityPerHour) {}
    public record WorkDay(Long id, Long pvzId, LocalDate date, String openTime, String closeTime, boolean closed) {}
    public record Region(Long id, String name) {}
}
