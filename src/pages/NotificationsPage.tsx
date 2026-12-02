import { type DashboardData, pointCode } from '../data/dashboard.ts';
import Header from '../components/Navigation.tsx';
import  { links } from '../constants/HeaderLinksLogin.tsx';
import GhostButtonMedium from '../components/smallComponents/Buttons/Ghost/GhostButtonMedium.tsx';
import PvzFilterColor from '../components/smallComponents/Inputs/Filters/PvzFilterColor.tsx';
import NotificationList from '../components/NotificationList.tsx';
import { useState } from 'react';
import './NotificationsPage.css';

export default function NotificationsPage({ data }: { data: DashboardData }) {
    const pvzArray = data.pvz.map(pointCode);
    const [selectedIds, setSelectedIds] = useState(pvzArray);
    const [activeInnerTab, setActiveInnerTab] = useState(0);
    const notices = data.notifications.filter(notice => {
        const code = /ПВЗ\s+(\d+)/u.exec(notice.title ?? '')?.[1];
        return (!code || selectedIds.includes(code)) && (activeInnerTab === 0 || Boolean(notice.readAt) === (activeInnerTab === 2));
    });
    return (
        <div className="page notifications-page">
            <Header
            links={links}></Header>
            <section className="page__content notifications__content">
                <div className="notifications-page__header">
                    <h1 className="notifications-header__title">Уведомления</h1>
                    <button className="notifications-header__button" disabled>Прочитать все</button>
                </div>
                <div className="notifications-page__action-group">
                    <span onClick={() => setActiveInnerTab(0)}>
                        <GhostButtonMedium title="Все" isActive={activeInnerTab == 0}></GhostButtonMedium>
                    </span>
                    <span onClick={() => setActiveInnerTab(1)}>
                        <GhostButtonMedium title="Непрочитанные" isActive={activeInnerTab == 1}></GhostButtonMedium>
                    </span>
                    <span onClick={() => setActiveInnerTab(2)}>
                        <GhostButtonMedium title="Прочитанные" isActive={activeInnerTab === 2} />
                    </span>
                    <PvzFilterColor
                    pvzArray={pvzArray}
                    selectedIds={selectedIds}
                    setSelectedIds={setSelectedIds}></PvzFilterColor>
                </div>
                <NotificationList notices={notices} emptyMessage="Уведомлений нет." buttonTitle="Открыть журнал" />
            </section>
        </div>
    );
}