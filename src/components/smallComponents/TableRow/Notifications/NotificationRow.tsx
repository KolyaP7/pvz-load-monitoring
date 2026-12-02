import './NotificationRow.css'
import { useState } from 'react';
import notificationIcons from '../../../../assets/notification-icons.svg?no-inline';
import PrimaryButtonMedium from '../../Buttons/Primary/PrimaryButtonMedium.tsx';

interface NotificationRowProps{
    notificationType: 'read' | 'notRead',
    eventType: string | null,
    level: 'ERROR' | 'WARNING' | null,
    notificationText: string,
    notificationDescription: string,
    notificationTime: string,
    buttonTitle?: string,
    onReadChange?: (read: boolean) => Promise<void>

}

const iconVariants = {
    IMPORT_FAILED: 'error',
    IMPORT_PARTIALLY_COMPLETED: 'warning',
    IMPORT_DUPLICATES_SKIPPED: 'warning',
    PVZ_OVERLOAD_DETECTED: 'warning',
    KPI_TARGET_MISSED: 'warning',
    CAPACITY_NOT_CONFIGURED: 'error',
    IMPORT_COMPLETED: 'success',
    PVZ_LOAD_NORMALIZED: 'success',
    KPI_TARGET_REACHED: 'success',
    DATA_UPDATE_RESTORED: 'success',
    ANALYTICS_CALCULATION_COMPLETED: 'success',
    PVZ_SCHEDULE_CHANGED: 'info',
    PVZ_CAPACITY_CHANGED: 'info',
    KPI_THRESHOLD_CHANGED: 'info',
    PVZ_ACCESS_GRANTED: 'info',
    PVZ_ACCESS_REVOKED: 'info',
    USER_ROLE_CHANGED: 'info',
} as const;

export default function NotificationRow({notificationType, eventType, level, notificationText, notificationDescription, notificationTime, buttonTitle, onReadChange}: NotificationRowProps){
    const icon = eventType && Object.hasOwn(iconVariants, eventType)
        ? eventType as keyof typeof iconVariants : 'default';
    const variant = level === 'ERROR' ? 'error' : level === 'WARNING' ? 'warning'
        : icon === 'default' ? 'info' : iconVariants[icon];
    const read = notificationType === 'read';
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(false);

    async function toggleRead() {
        if (!onReadChange) return;
        setSaving(true);
        setError(false);
        try {
            await onReadChange(!read);
        } catch {
            setError(true);
        } finally {
            setSaving(false);
        }
    }

    const readAction = read ? 'Отметить непрочитанным' : 'Отметить прочитанным';
    return (
        <div className="notification-row">
            {notificationType == 'notRead' ? <div className="notification-decoration"></div> : ''}
            <span className="notification-row__icon" data-variant={variant} aria-hidden="true">
                <svg className="notification-row__svg" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
                    focusable="false">
                    <use href={`${notificationIcons}#${icon}`} />
                </svg>
            </span>
            <div className="notification-row__text-content">
                <h3>{notificationText}</h3>
                <p>{notificationDescription}</p>
            </div>
            <p className="notification-row__time">{notificationTime}</p>
            {(onReadChange || buttonTitle) && <div className="notification-row__action">
                {onReadChange && <>
                    <p className="notification-row__status">{read ? 'Прочитано' : 'Не прочитано'}</p>
                    <button type="button" className="notification-row__read-button"
                        disabled={saving} onClick={toggleRead}>
                        {saving ? 'Сохраняем…' : readAction}
                    </button>
                    {error && <p role="alert">Не удалось сохранить статус.</p>}
                </>}
                {buttonTitle && <PrimaryButtonMedium title={buttonTitle} />}
            </div>}
        </div>
    );
}