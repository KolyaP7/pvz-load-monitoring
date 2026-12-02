import { type DashboardData, initialWeek, daysOfWeek, dateKey, inDateRange, pointCode, summarizeLoad, averageLoad, downloadCsv, loadPercent, rate } from '../data/dashboard.ts';
import Header from '../components/Navigation.tsx';
import  { links } from '../constants/HeaderLinksLogin.tsx';
import RegionFilterUnique from '../components/smallComponents/Inputs/Filters/RegionFilterUnique.tsx';
import PvzFilterUnique from '../components/smallComponents/Inputs/Filters/PvzFilterUnique.tsx';
import OperationTypesFilter from '../components/smallComponents/Inputs/Filters/OperationTypesFilter.tsx';
import DateInput from '../components/smallComponents/Inputs/DateInput/DateInput.tsx';
import AnalyticsHeaderCard from '../components/smallComponents/Cards/AnalyticsHeaderCard.tsx';
import AnalyticsOperationsField from '../components/AnalyticsOperationsField.tsx';
import { useState } from 'react';
import TableScheduleFieldMain from '../components/smallComponents/TableRow/Secondary/TableScheduleFieldMain.tsx';
import LoadField from '../components/smallComponents/TableRow/Table/LoadField.tsx';
import PrimaryButtonMedium from '../components/smallComponents/Buttons/Primary/PrimaryButtonMedium.tsx';
import TableScheduleTimeField from '../components/smallComponents/TableRow/Secondary/TableScheduleTimeField.tsx';

import './AnalyticsPage.css'

export default function AnalyticsPage({ data }: { data: DashboardData }) {
    const [firstDay, setFirstDay] = useState(() => initialWeek(data));
    const weekDays = daysOfWeek(firstDay);
    const lastDay = weekDays[6];
    const regions = data.regions.map(region => region.name);
    const [region, setRegion] = useState('');
    const points = data.pvz.filter(point => !region || data.regions.find(row => row.id === point.regionId)?.name === region);
    const pvzArray = points.map(pointCode);
    const [pointCodeFilter, setSelectedPvz] = useState('');
    const point = points.find(point => pointCode(point) === pointCodeFilter) ?? points[0];
    const selectedPvz = point ? pointCode(point) : '';
    const operationsArray = [...new Set(data.operations.map(row => row.type))];
    const [selectedOperations, setSelectedOperations] = useState(operationsArray);
    const operations = data.operations.filter(row => selectedOperations.includes(row.type));
    const load = summarizeLoad({ ...data, operations });
    const hours = Array.from({ length: 16 }, (_, index) => `${String(index + 7).padStart(2, '0')}:00`);
    const pointHours = load.hours.filter(row => row.pvzId === point?.id && row.open && inDateRange(row.date, firstDay, lastDay));
    const peak = pointHours.filter(row => row.time >= '17:00' && row.time < '20:00');
    const overloaded = pointHours.filter(row => row.overloaded);
    const overloadHours = new Set(overloaded.map(row => row.date + 'T' + row.time));
    const overloadOps = operations.filter(row => row.pvzId === point?.id && row.timestamp && overloadHours.has(row.timestamp.slice(0, 16)));
    const percentage = ['OUT', 'IN', 'RETURN'].map(type => rate(overloadOps.filter(row => row.type === type).length, overloadOps.length));
    const avgLoad = points.map(point => averageLoad(load.hours.filter(row => row.pvzId === point.id && row.open
        && inDateRange(row.date, firstDay, lastDay) && row.time >= '17:00' && row.time < '20:00')));
    const exportHours = () => downloadCsv('HourlyLoad.csv', ['pvz_id', 'date', 'hour', 'operations', 'capacity', 'load_percent'],
        load.hours.filter(row => row.pvzId === point?.id && inDateRange(row.date, firstDay, lastDay))
          .map(row => [selectedPvz, row.date, row.time, row.operations, row.capacity, loadPercent(row.operations, row.capacity)]));
    return (
        <div className="page analytics-page">
            <Header
            links={links}></Header>
            <section className="page__content analytics-page">
                <div className="analytics-page__header">
                    <h1 className="analytics-page__title">Аналитика загрузки</h1>
                    <PrimaryButtonMedium title='Экспорт CSV' onClick={exportHours}></PrimaryButtonMedium>
                </div>
                <div className="analytics-page__filters-grid">
                    <DateInput
                    initialDate={firstDay} setFirstDay={setFirstDay}
                    ></DateInput>
                    <RegionFilterUnique
                    regionsArray={regions} selectedRegion={region} setSelectedRegion={setRegion}
                    ></RegionFilterUnique>
                    <PvzFilterUnique
                    pvzArray={pvzArray}
                    selectedPvz={selectedPvz}
                    setSelectedPvz={setSelectedPvz}></PvzFilterUnique>
                    <OperationTypesFilter
                    operationsArray={operationsArray}
                    selectedOperations={selectedOperations}
                    setSelectedOperations={setSelectedOperations}
                    ></OperationTypesFilter>
                </div>
                <div className="analytics-page__cards-grid">
                    <AnalyticsHeaderCard
                    title="Средняя загрузка в часы пик"
                    percent={averageLoad(peak) ?? 0}
                    goal="< 85%"
                    id={0}

                    svgLink="/svg/analytics.svg#avg-load-per-hour-pick"></AnalyticsHeaderCard>
                    <AnalyticsHeaderCard
                    title="Доля перегруженных интервалов"
                    percent={rate(overloaded.length, pointHours.length)}
                    goal="< 15%"
                    svgLink="/svg/analytics.svg#percentage-overload-intervals"></AnalyticsHeaderCard>
                </div>
                <div className="analytics-page__main-content-grid">
                    <div className="analytics-page__main-content-heat-map-feild">
                        <div className="analytics-page__main-content-heat-map-header">
                            <h3>Загрузка по дням и часам</h3>
                            <p>{selectedPvz}</p>
                        </div>
                        <div className="analytics-page__main-content-heat-map">
                            <div className="analytics-page__main-content-heat-map-time">
                                <TableScheduleTimeField time='День'></TableScheduleTimeField>
                                {hours.map((time) => (
                                    <TableScheduleTimeField key={time} time={time}></TableScheduleTimeField>
                                ))}
                            </div>
                            {weekDays.map((day, index) => {
                                const dayLoads = hours.map(time => {
                                    const row = pointHours.find(row => row.date === dateKey(day) && row.time === time);
                                    return row ? loadPercent(row.operations, row.capacity) : null;
                                });

                                return (
                                    <div
                                    key={index}
                                    className="analytics-page__main-content-heat-map-row"
                                    >
                                    <TableScheduleFieldMain date={day} small={true}/>

                                    {dayLoads?.map((load, hourIndex) => (
                                        <LoadField key={hourIndex} small={true} load={load} />
                                    ))}
                                    </div>
                                );
                                })}

                        </div>
                        <div className="analytics-page__pvz-load-legend">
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
                        </div>
                    </div>
                    <AnalyticsOperationsField
                    percentage={percentage}></AnalyticsOperationsField>
                </div>
                <div className="analytics-page__comparison-region-pvz">
                    <div className="analytics-page__comparison-region-pvz-header">
                        <h3>Сравнение ПВЗ региона</h3>
                        <p>Средняя загрузка в часы пик</p>
                    </div>
                    <div className="analytics-page__comparison-region-pvz-content">
                        {pvzArray.map((pvzId, index) => (
                            <div key={index} className="analytics-page__comparison-region-pvz-row">
                                {pvzId == selectedPvz ? (
                                    <p className="analytics-page__comparison-region-pvz-text-id analytics-page__comparison-region-pvz-text">{pvzId}</p>
                                ) : ''}
                                {pvzId != selectedPvz ? (
                                    <p className="analytics-page__comparison-region-pvz-text">{pvzId}</p>
                                ) : ''}
                                <div className="analytics-page__comparison-region-pvz-progress-bar">
                                    <div
                                    className="analytics-page__comparison-region-pvz-progress-bar-primary-color"
                                    style={{width: `${Math.min(100, avgLoad[index] ?? 0)}%`}}>
                                    </div>
                                </div>
                                <p>{avgLoad[index] === null ? "—" : `${avgLoad[index]}%`}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}