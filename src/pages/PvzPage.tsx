import { type DashboardData, initialWeek, daysOfWeek, dateKey, pointCode, summarizeLoad, averageLoad, rate, scheduleForWeek, scheduleColumns, downloadCsv } from '../data/dashboard.ts';
import './PvzPage.css'

import  { links } from '../constants/HeaderLinksLogin.tsx';
import Header from '../components/Navigation.tsx';
import PvzCard from '../components/smallComponents/Cards/PvzCard.tsx';
import GhostButtonMedium from '../components/smallComponents/Buttons/Ghost/GhostButtonMedium.tsx'
import TableScheduleRow from '../components/smallComponents/TableRow/Secondary/TableScheduleRow.tsx'
import TableScheduleFieldMain from '../components/smallComponents/TableRow/Secondary/TableScheduleFieldMain.tsx'
import TableRow from '../components/smallComponents/TableRow/Table/TableRow.tsx';
import DateInput from '../components/smallComponents/Inputs/DateInput/DateInput.tsx';
import PvzFilterColor from '../components/smallComponents/Inputs/Filters/PvzFilterColor.tsx';
import AddressFilterColor from '../components/smallComponents/Inputs/Filters/AddressFilterColor.tsx';
import PrimaryButtonMedium from '../components/smallComponents/Buttons/Primary/PrimaryButtonMedium.tsx'

import SearchField from '../components/smallComponents/Inputs/SearchInput/SearchInput.tsx';


import { useState } from 'react';

export default function PvzPage({ data }: { data: DashboardData }) {
    const [activeTab, setActiveTab] = useState(0);
    const [firstDay, setFirstDay] = useState(() => initialWeek(data));
    const weekDays = daysOfWeek(firstDay);
    const pvzArray = data.pvz.map(pointCode);
    const [selectedIds, setSelectedIds] = useState(pvzArray);
    const addressesArray = [...new Set(data.pvz.map(point => point.address))];
    const [selectedAddresses, setSelectedAddresses] = useState(addressesArray);
    const { days, hours } = summarizeLoad(data);
    const handleClick_1 = () => setActiveTab(0);
    const handleClick_2 = () => setActiveTab(1);
    const [search, setSearch] = useState('');
    const handleClick_3 = () => setActiveTab(2);
    const selectedPoints = data.pvz.filter(point =>
        selectedIds.includes(pointCode(point)) && selectedAddresses.includes(point.address)
        && `${pointCode(point)} ${point.address}`.toLowerCase().includes(search.toLowerCase()));
    const exportSchedule = () => downloadCsv('Schedule.csv', scheduleColumns,
        selectedPoints.flatMap(point => data.schedule.flatMap(row => {
            const weekday = weekDays.findIndex(day => dateKey(day) === row.date);
            if (row.pvzId !== point.id || weekday < 0) return [];
            return [[pointCode(point), row.date, weekday, row.openTime, row.closeTime, Number(row.closed)]];
        })));
    return (
        <div className="page pvz-page">
            <Header links={links}></Header>
            <section className="page__content pvz__content">
                <div className="pvz-page__header">
                    <h1 className="pvz-page__title">Данные о ПВЗ в регионе</h1>
                    {/* {activeTab==0 ?
                        <PrimaryButtonMedium title="Экспорт списка ПВЗ CSV"></PrimaryButtonMedium>
                        : ""
                    }
                    {activeTab==1 ?
                        <PrimaryButtonMedium title="Экспорт данных ПВЗ CSV"></PrimaryButtonMedium>
                        : ""
                    } */}
                    {activeTab==2 ?
                        <PrimaryButtonMedium title="Экспорт CSV" onClick={exportSchedule}></PrimaryButtonMedium>
                        : ""
                    }
                </div>
                <div className="pvz-page__action-group">
                    <span onClick={handleClick_1}>
                    <GhostButtonMedium title="Список" isActive={activeTab == 0}></GhostButtonMedium>
                    </span>
                    <span onClick={handleClick_2}>
                    <GhostButtonMedium title="Таблица" isActive={activeTab == 1}></GhostButtonMedium>
                    </span>
                    <span onClick={handleClick_3}>
                    <GhostButtonMedium title="Расписание" isActive={activeTab == 2}></GhostButtonMedium>
                    </span>
                    <SearchField value={search} onChange={setSearch} />

                </div>

                {activeTab == 0 ? ( <>
                    <div className="pvz-page__filter-grid">
                        <AddressFilterColor
                        addressesArray={addressesArray}
                        selectedAddresses={selectedAddresses}
                        setSelectedAddresses={setSelectedAddresses}
                        ></AddressFilterColor>
                        <PvzFilterColor
                        pvzArray={pvzArray}
                        selectedIds={selectedIds}
                        setSelectedIds={setSelectedIds}></PvzFilterColor>
                    </div>
                    <div className="pvz-page__cards-grid">
                    {selectedPoints.map(point => {
                            const monthly = days.filter(row => row.pvzId === point.id && row.date.startsWith(dateKey(firstDay).slice(0, 7)));
                            const load = averageLoad(monthly);
                            return <PvzCard key={point.id} title={`ПВЗ ${pointCode(point)}`}
                                description={data.regions.find(region => region.id === point.regionId)?.name ?? '—'}
                                address={point.address} monthRevenue="—" monthLoad={load === null ? '—' : `${load}%`} />;
                        })}
                </div>
                </>) : ""}
                {activeTab == 1 ? ( <>
                    <div className="pvz-page__filter-grid">
                        <AddressFilterColor
                        addressesArray={addressesArray}
                        selectedAddresses={selectedAddresses}
                        setSelectedAddresses={setSelectedAddresses}
                        ></AddressFilterColor>
                        <PvzFilterColor
                        pvzArray={pvzArray}
                        selectedIds={selectedIds}
                        setSelectedIds={setSelectedIds}></PvzFilterColor>
                    </div>
                    <div className="pvz-page__table-grid">
                        <TableRow
                        isHeader={true}
                        pvzId='ID ПВЗ'
                        address="Адрес"
                        capacityPerHour='Мощность, оп./ч'
                        loadHoursPick='Загрузка в часы пик'
                        overloadHours='Перегруженные часы'
                        loadHoursPickGoal={85}
                        overloadHoursGoal={15}
                        ></TableRow>
                        {selectedPoints.map(point => {
                            const activeHours = hours.filter(row => row.pvzId === point.id && row.open);
                            const peak = activeHours.filter(row => row.time >= '17:00' && row.time < '20:00');
                            return <TableRow key={point.id} pvzId={pointCode(point)} address={point.address}
                                capacityPerHour={point.capacityPerHour} loadHoursPick={averageLoad(peak) ?? '—'}
                                overloadHours={rate(activeHours.filter(row => row.overloaded).length, activeHours.length)}
                                loadHoursPickGoal={85} overloadHoursGoal={15} />;
                        })}
                    </div>
                    </>
                ) : ""
                }
                {activeTab == 2 ? (
                    <>
                    <div className="pvz-page__schedule-table-grid">
                        <div className="pvz-page__filter-grid">
                            <DateInput
                            initialDate={firstDay} setFirstDay={setFirstDay}
                            ></DateInput>

                            <PvzFilterColor
                            pvzArray={pvzArray}
                            selectedIds={selectedIds}
                            setSelectedIds={setSelectedIds}></PvzFilterColor>
                        </div>
                        <div className="pvz-page__schedule-table-grid-header">
                            <TableScheduleFieldMain title="ID ПВЗ"></TableScheduleFieldMain>
                            {weekDays.map((dayDate, index) => (
                                <TableScheduleFieldMain
                                key={index}
                                date={dayDate}>
                                </TableScheduleFieldMain>
                            ))}
                        </div>

                        {selectedPoints.map(pointCode).map((pvzId, index) => (
                            <TableScheduleRow
                                key={index}
                                pvzId={pvzId}
                                pvzGrafic={scheduleForWeek(data, pvzId, weekDays)}></TableScheduleRow>
                            ))}

                    </div>
                    </>
                ) : ""}


            </section>
        </div>
    );
}