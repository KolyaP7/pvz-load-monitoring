package com.example.demo.Demo;

import com.example.demo.Entities.Notifications;
import com.example.demo.Entities.Pvz;
import com.example.demo.Entities.User;
import com.example.demo.Notifications.NotificationsLevel;
import com.example.demo.Notifications.NotificationsTypes;
import com.example.demo.Repositories.NotificationsRepository;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import org.springframework.stereotype.Component;

@Component
public class DemoNotifications {
    private static final String ORIGINAL_TIME = "2026-11-26T19:00:00+03:00";
    private static final String ORIGINAL_TITLE = "Перегрузка ПВЗ 123";
    private static final OffsetDateTime START = OffsetDateTime.parse("2026-11-17T09:00:00+03:00");
    private static final int NOTICE_COUNT = 100;
    private final NotificationsRepository notifications;

    DemoNotifications(NotificationsRepository notifications) {
        this.notifications = notifications;
    }

    public void seed(User user) {
        var points = user.getPickupPoints().stream().sorted(Comparator.comparing(Pvz::getCode)).toList();
        if (points.isEmpty()) return;

        var existing = notifications.findByRecipientId(user.getId());
        var sequences = new HashSet<Integer>();
        for (Notifications notice : existing) {
            if (notice.getDemoSequence() != null) {
                sequences.add(notice.getDemoSequence());
            } else if (ORIGINAL_TITLE.equals(notice.getTitle()) && ORIGINAL_TIME.equals(notice.getOccurred_at())
                    && notice.getType() == NotificationsTypes.PVZ_OVERLOAD_DETECTED) {
                notice.markDemo(0, NotificationsLevel.WARNING);
                sequences.add(0);
            }
        }

        var pending = new ArrayList<Notifications>();
        int offset = Math.floorMod(user.getLogin().hashCode(), 101);
        var types = NotificationsTypes.values();
        for (int sequence = 0; sequence < NOTICE_COUNT; sequence++) {
            if (sequences.contains(sequence)) continue;
            Notifications notice;
            if (sequence == 0) {
                notice = new Notifications(NotificationsTypes.PVZ_OVERLOAD_DETECTED, ORIGINAL_TITLE,
                        "46 операций за час при лимите 40", ORIGINAL_TIME, ORIGINAL_TIME, null,
                        "26 ноября, 18:00–19:00 МСК, загрузка 115%");
                notice.markDemo(sequence, NotificationsLevel.WARNING);
            } else {
                var type = types[(sequence - 1 + offset) % types.length];
                Pvz point = points.get((sequence + sequence / types.length + offset) % points.size());
                var event = describe(type);
                var time = START.plusDays((sequence - 1) / 8).plusMinutes(((sequence - 1) % 8) * 67L + offset);
                String readAt = (sequence + offset) % 3 == 0 ? time.plusMinutes(32).toString() : null;
                notice = new Notifications(type, event.title() + " · ПВЗ " + point.getCode(), event.text(),
                        time.toString(), time.plusMinutes(2).toString(), readAt,
                        point.getAddress() + " · Получатель: " + user.getName() + " " + user.getLast_name());
                notice.markDemo(sequence, event.level());
            }
            notice.assignTo(user);
            pending.add(notice);
        }
        notifications.saveAll(pending);
    }

    private Event describe(NotificationsTypes type) {
        return switch (type) {
            case IMPORT_FAILED -> new Event("Ошибка импорта", "Обработка остановлена из-за отсутствующей колонки в CSV.", NotificationsLevel.ERROR);
            case IMPORT_PARTIALLY_COMPLETED -> new Event("Частичный импорт", "Корректные строки загружены. Проверьте строки с ошибками.", NotificationsLevel.WARNING);
            case IMPORT_DUPLICATES_SKIPPED -> new Event("Пропущены дубликаты", "Операции с уже загруженными идентификаторами пропущены.", NotificationsLevel.WARNING);
            case PVZ_OVERLOAD_DETECTED -> new Event("Перегрузка", "Проверьте пиковые интервалы в почасовой аналитике.", NotificationsLevel.WARNING);
            case KPI_TARGET_MISSED -> new Event("Цель KPI не достигнута", "Посмотрите сравнение загрузки и целевого значения.", NotificationsLevel.WARNING);
            case CAPACITY_NOT_CONFIGURED -> new Event("Не задана мощность", "Для расчёта загрузки нужна пропускная способность.", NotificationsLevel.ERROR);
            case IMPORT_COMPLETED -> new Event("Импорт завершён", "Пакет операций обработан.", null);
            case PVZ_LOAD_NORMALIZED -> new Event("Загрузка нормализовалась", "Показатель вернулся в допустимый диапазон.", null);
            case KPI_TARGET_REACHED -> new Event("Цель KPI достигнута", "Показатель соответствует целевому значению.", null);
            case DATA_UPDATE_RESTORED -> new Event("Обновление данных восстановлено", "Новые операции снова поступают в журнал.", null);
            case ANALYTICS_CALCULATION_COMPLETED -> new Event("Аналитика обновлена", "Почасовая и дневная сводки готовы.", null);
            case PVZ_SCHEDULE_CHANGED -> new Event("Расписание изменено", "Проверьте время открытия и закрытия в расписании.", null);
            case PVZ_CAPACITY_CHANGED -> new Event("Мощность изменена", "Обновлён лимит операций в час.", null);
            case KPI_THRESHOLD_CHANGED -> new Event("Порог KPI изменён", "Новый порог отображается в настройках показателя.", null);
            case PVZ_ACCESS_GRANTED -> new Event("Выдан доступ", "В журнале прав появилась запись о предоставлении доступа.", null);
            case PVZ_ACCESS_REVOKED -> new Event("Отозван доступ", "В журнале прав появилась запись об отзыве доступа.", null);
            case USER_ROLE_CHANGED -> new Event("Роль пользователя изменена", "В журнале прав зарегистрировано изменение роли.", null);
        };
    }

    private record Event(String title, String text, NotificationsLevel level) {}
}
