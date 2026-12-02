package com.example.demo.Notifications;

public enum NotificationsTypes{
        // Ошибки и предупреждения
        IMPORT_FAILED,
        IMPORT_PARTIALLY_COMPLETED,
        IMPORT_DUPLICATES_SKIPPED,
        PVZ_OVERLOAD_DETECTED,
        KPI_TARGET_MISSED,
        CAPACITY_NOT_CONFIGURED,

        // Позитивные уведомления
        IMPORT_COMPLETED,
        PVZ_LOAD_NORMALIZED,
        KPI_TARGET_REACHED,
        DATA_UPDATE_RESTORED,
        ANALYTICS_CALCULATION_COMPLETED,

        // Информирующие уведомления
        PVZ_SCHEDULE_CHANGED,
        PVZ_CAPACITY_CHANGED,
        KPI_THRESHOLD_CHANGED,
        PVZ_ACCESS_GRANTED,
        PVZ_ACCESS_REVOKED,
        USER_ROLE_CHANGED
}
