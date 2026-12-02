import { useContext } from 'react';
import { SessionContext } from '../data/SessionContext.ts';
import { formatDate, formatTimestamp, type Notice } from '../data/dashboard.ts';
import NotificationRow from './smallComponents/TableRow/Notifications/NotificationRow.tsx';
import './NotificationList.css';

function noticeTime(notice: Notice) {
    return notice.occurredAt ?? notice.createdAt ?? '';
}

export default function NotificationList({ notices, emptyMessage, buttonTitle }: {
    notices: Notice[];
    emptyMessage: string;
    buttonTitle?: string;
}) {
    const session = useContext(SessionContext);
    const groups = new Map<string, Notice[]>();
    for (const notice of [...notices].sort((a, b) => noticeTime(b).localeCompare(noticeTime(a)))) {
        const day = noticeTime(notice).slice(0, 10);
        const group = groups.get(day);
        if (group) group.push(notice);
        else groups.set(day, [notice]);
    }

    return <div className="notifications-page__main-content">
        {groups.size === 0 && <p>{emptyMessage}</p>}
        {[...groups].map(([date, group]) => (
            <div key={date} className="notifications-page__main-content-field">
                <h2 className="notifications-page__main-content-field-title">{formatDate(date)}</h2>
                {group.map(notice => {
                    const level = notice.level === 'ERROR' ? 'Ошибка'
                        : notice.level === 'WARNING' ? 'Предупреждение' : null;
                    return <NotificationRow key={notice.id}
                        notificationType={notice.readAt ? 'read' : 'notRead'}
                        eventType={notice.type}
                        level={notice.level}
                        notificationText={notice.title ?? notice.type ?? 'Уведомление'}
                        notificationDescription={[level, notice.text, notice.details].filter(Boolean).join(' · ')}
                        notificationTime={formatTimestamp(noticeTime(notice))}
                        onReadChange={session && ((read) => session.setNotificationRead(notice.id, read)) || undefined}
                        buttonTitle={buttonTitle} />;
                })}
            </div>
        ))}
    </div>;
}
