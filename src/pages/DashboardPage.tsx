import { type DashboardData, initialWeek, daysOfWeek, dateKey, pointCode, summarizeLoad, averageLoad, loadPercent, inDateRange, overloadedPickupPointCount } from '../data/dashboard.ts';
import Navigation from '../components/Navigation.tsx';
import  { links } from '../constants/HeaderLinksLogin.tsx';
import { useState } from 'react';
import './DashboardPage.css';
import DashboardCard from '../components/smallComponents/Cards/DashboardCard.tsx';
import DateInput from '../components/smallComponents/Inputs/DateInput/DateInput.tsx';
import PvzFilterColor from '../components/smallComponents/Inputs/Filters/PvzFilterColor.tsx';
import TableScheduleRow from '../components/smallComponents/TableRow/Secondary/TableScheduleRow.tsx'
import TableScheduleFieldMain from '../components/smallComponents/TableRow/Secondary/TableScheduleFieldMain.tsx'

import DashboardRow from '../components/smallComponents/TableRow/DashboardRow.tsx';

export default function DashboardPage({ data }: { data: DashboardData }) {
    const [firstDay, setFirstDay] = useState(() => initialWeek(data));
    const weekDays = daysOfWeek(firstDay);
    const lastDay = weekDays[6];
    const pvzArray = data.pvz.map(pointCode);
    const [selectedIds, setSelectedIds] = useState(pvzArray);
    const { days } = summarizeLoad(data);
    const points = data.pvz.filter(point => selectedIds.includes(pointCode(point)));
    const ids = new Set(points.map(point => point.id));
    const weekTotals = days.filter(day => ids.has(day.pvzId) && inDateRange(day.date, firstDay, lastDay));
    const operations = data.operations.filter(row => ids.has(row.pvzId) && row.timestamp
        && inDateRange(row.timestamp.slice(0, 10), firstDay, lastDay));
    const overloaded = overloadedPickupPointCount(weekTotals);
    const average = averageLoad(weekTotals);
    const DashboardIconNames = ['operations', 'weeklyLoad', 'overload'] as const;

    return (
        <div className="page home-page">
            <Navigation links={links} />
            <section className="page__content home-page__content">
                <section className="section home-page__pvz-load-field">
                    <div className="pvz-load-field__header">
                        <h1 className="pvz-load-field__header-title">Загрузка ПВЗ</h1>

                    </div>
                    <div className="pvz-load-field__cards-grid">
                        <DashboardCard
                        title="Операции"
                        mainInformation={operations.length.toLocaleString('ru-RU')}
                        name={DashboardIconNames[0]}></DashboardCard>
                        <DashboardCard
                        title="Загрузка за неделю"
                        mainInformation={average === null ? "—" : `${average}%`}
                        name={DashboardIconNames[1]}></DashboardCard>
                        <DashboardCard
                        title="ПВЗ с перегрузкой"
                        mainInformation={`${overloaded} из ${points.length}`}
                        name={DashboardIconNames[2]}></DashboardCard>
                    </div>
                </section>
                <section className="section home-page__pvz-load-schedule">
                    <div className="home-page__pvz-load-schedule-header">
                        <h1 className="home-page__pvz-load-schedule-header-title">Календарь загрузки</h1>
                        <DateInput
                        initialDate={firstDay} setFirstDay={setFirstDay}

                        ></DateInput>
                        <PvzFilterColor
                        pvzArray={pvzArray}
                        selectedIds={selectedIds}
                        setSelectedIds={setSelectedIds}
                        ></PvzFilterColor>
                    </div>
                    <div className="pvz-page__schedule-table-grid">
                        <div className="pvz-page__schedule-table-grid-header">
                            <TableScheduleFieldMain title="ID ПВЗ"></TableScheduleFieldMain>
                            {weekDays.map((dayDate, index) => (
                                <TableScheduleFieldMain
                                key={index}
                                date={dayDate}>
                                </TableScheduleFieldMain>
                            ))}
                        </div>

                        {points.map(point => (
                            <TableScheduleRow key={point.id} pvzId={pointCode(point)}
                                loadArray={weekDays.map(date => {
                                    const day = days.find(day => day.pvzId === point.id && day.date === dateKey(date));
                                    return day ? loadPercent(day.operations, day.capacity) : null;
                                })} />
                        ))}

                    </div>
                    <div className="home-page__pvz-load-legend">
                        <div className="home-page__pvz-load-legend-item">
                            <div className="home-page__pvz-load-legend-item-color">

                            </div>
                            <p className="home-page__pvz-load-legend-item-text">Загрузка до 85%</p>
                        </div>
                        <div className="home-page__pvz-load-legend-item">
                            <div className="home-page__pvz-load-legend-item-color">

                            </div>
                            <p className="home-page__pvz-load-legend-item-text">Загрузка 86-105%</p>
                        </div>
                        <div className="home-page__pvz-load-legend-item">
                            <div className="home-page__pvz-load-legend-item-color">

                            </div>
                            <p className="home-page__pvz-load-legend-item-text">Перегрузка от 106%</p>
                        </div>
                    </div>
                </section>
                <section className="section home-page__pvz-load-rows">
                    {points.map(point => {
                        const day = days.find(row => row.pvzId === point.id && row.date === dateKey(firstDay));
                        const rows = operations.filter(row => row.pvzId === point.id && row.timestamp?.slice(0, 10) === dateKey(firstDay));
                        return <DashboardRow key={point.id} pvzId={Number(point.code) || point.id} date={firstDay}
                            amountOperations={rows.length} capacity={day?.capacity ?? 0}
                            operationIn={rows.filter(row => row.type === 'IN').length}
                            operationOut={rows.filter(row => row.type === 'OUT').length}
                            operationReturn={rows.filter(row => row.type === 'RETURN').length} />;
                    })}

                </section>
            </section>
        </div>
    );
}