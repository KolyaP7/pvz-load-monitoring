import { type DashboardData, initialWeek, daysOfWeek, pointCode, summarizeLoad, averageLoad, rate, scheduleForWeek, downloadCsv } from '../data/dashboard.ts';
import Header from '../components/Navigation.tsx';
import  { links } from '../constants/HeaderLinksLogin.tsx';
import GhostButtonMedium from '../components/smallComponents/Buttons/Ghost/GhostButtonMedium.tsx'
import PrimaryButtonMedium from '../components/smallComponents/Buttons/Primary/PrimaryButtonMedium.tsx'
import SecondaryButtonMedium from '../components/smallComponents/Buttons/Secondary/SecondaryButtonMedium.tsx'



import TableScheduleRow from '../components/smallComponents/TableRow/Secondary/TableScheduleRow.tsx'
import TableScheduleFieldMain from '../components/smallComponents/TableRow/Secondary/TableScheduleFieldMain.tsx'
import PvzFilterColor from '../components/smallComponents/Inputs/Filters/PvzFilterColor.tsx';
import DateInput from '../components/smallComponents/Inputs/DateInput/DateInput.tsx';
import AddressFilterColor from '../components/smallComponents/Inputs/Filters/AddressFilterColor.tsx';

import OperationRows from '../components/OperationRows.tsx';

import TableRow from '../components/smallComponents/TableRow/Table/TableRow.tsx';

import { useState } from 'react';
import './SettingsPage.css';

export default function SettingsPage({ data }: { data: DashboardData }) {
    const [activeTab, setActiveTab] = useState(0);
    const [firstDay, setFirstDay] = useState(() => initialWeek(data));
    const weekDays = daysOfWeek(firstDay);
    const pvzArray = data.pvz.map(pointCode);
    const [selectedIds, setSelectedIds] = useState(pvzArray);
    const addressesArray = [...new Set(data.pvz.map(point => point.address))];
    const [selectedAddresses, setSelectedAddresses] = useState(addressesArray);
    const { hours } = summarizeLoad(data);
    const handleClick_1 = () => setActiveTab(0);
    const handleClick_2 = () => setActiveTab(1);
    const selectedPoints = data.pvz.filter(point =>
        selectedIds.includes(pointCode(point)) && selectedAddresses.includes(point.address));
    const [activeInnerTab, setActiveInnerTab] = useState(0);
    const handleClick_1_inner_tab = () => setActiveInnerTab(0);
    const handleClick_2_inner_tab = () => setActiveInnerTab(1);
    const handleClick_3_inner_tab = () => setActiveInnerTab(2);
    const operationRows = [...data.operations].sort((a, b) => (b.timestamp ?? '').localeCompare(a.timestamp ?? ''));
    const names = ['Schedule.csv', 'PvzInformation.csv', 'Operations.csv'];
    const headers = [['pvz_id', 'date', 'open_time', 'close_time', 'is_closed'],
        ['pvz_id', 'region_id', 'region_name', 'address', 'capacity_per_hour'],
        ['operation_id', 'pvz_id', 'timestamp', 'type']];
    const downloadTemplate = () => downloadCsv(names[activeInnerTab], headers[activeInnerTab], []);
    return (
        <div className="page settings-page">
            <Header
            links={links}></Header>
            <section className="page__content settings__content">
                <h1 className="settings__title">Настройки</h1>
                <div className="operations-page__action-group">
                    <span onClick={handleClick_1}>
                        <GhostButtonMedium title="Импорт данных" isActive={activeTab == 0}></GhostButtonMedium>
                    </span>
                    <span onClick={handleClick_2}>
                        <GhostButtonMedium title="Параметры KPI" isActive={activeTab == 1}></GhostButtonMedium>
                    </span>

                </div>
                {activeTab == 0 ? (<>
                    <div className="settings-page__type-data">
                        <h3 className="settings-page__type-data-title">Тип данных</h3>
                        <div className="settings-page__action-group">
                            <span onClick={handleClick_1_inner_tab}>
                                <GhostButtonMedium title="Расписание" isActive={activeInnerTab == 0}></GhostButtonMedium>
                            </span>
                            <span onClick={handleClick_2_inner_tab}>
                                <GhostButtonMedium title="Данные ПВЗ" isActive={activeInnerTab == 1}></GhostButtonMedium>
                            </span>
                            <span onClick={handleClick_3_inner_tab}>
                                <GhostButtonMedium title="Операции" isActive={activeInnerTab == 2}></GhostButtonMedium>
                            </span>
                        </div>
                        <button className="settings-page__download-button" onClick={downloadTemplate}>Скачать шаблон CSV</button>
                        <div className="settings-page__download-file-field">
                            <div className="settings-page__download-file">
                                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
                                    <title>Файл CSV</title>
                                    <defs>
                                        <linearGradient id="csv-label" x2="0" y2="1">
                                        <stop stopColor="#8B78FF"/>
                                        <stop offset="1" stopColor="#615FFF"/>
                                        </linearGradient>
                                    </defs>

                                    <g fill="#242630" stroke="#B9BBCB" strokeWidth="2.6" strokeLinejoin="round">
                                        <path d="M18 6h18l15 15v32a5 5 0 0 1-5 5H18a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5Z"/>
                                        <path d="M36 6v12a3 3 0 0 0 3 3h12Z"/>
                                    </g>

                                    <rect x="10" y="30" width="44" height="26" rx="5" fill="url(#csv-label)"/>
                                    <text x="32" y="48.5" textAnchor="middle" fill="#FFF"
                                            fontFamily="Arial, sans-serif" fontSize="16" fontWeight="700">CSV</text>
                                </svg>
                                <div className="settings-page__download-file-information">
                                    {activeInnerTab == 0 ? <h3>Schedule.csv</h3> : ''}
                                    {activeInnerTab == 1 ? <h3>PvzInformation.csv</h3> : ''}
                                    {activeInnerTab == 2 ? <h3>Operations.csv</h3> : ''}
                                    {activeInnerTab == 0 ? <p>{data.schedule.length} записей в базе</p> : ''}
                                    {activeInnerTab == 1 ? <p>{data.pvz.length} записей в базе</p> : ''}
                                    {activeInnerTab == 2 ? <p>{data.operations.length} записей в базе</p> : ''}

                                </div>
                            </div>
                            <GhostButtonMedium title="Заменить файл" isActive={false} disabled />
                        </div>
                    </div>
                    {activeInnerTab == 0 ?
                    (<div className="settings-page__preview-data">
                        <h3 className="preview-data__title">Предпросмотр</h3>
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
                    </div>

                        {selectedIds.map((pvzId, index) => (
                            <TableScheduleRow
                                key={index}
                                pvzId={pvzId}
                                pvzGrafic={scheduleForWeek(data, pvzId, weekDays)}></TableScheduleRow>
                        ))}
                    </div>) : ''}
                    {activeInnerTab == 1 ?
                    (<div className="settings-page__preview-data">
                        <h3 className="preview-data__title">Предпросмотр</h3>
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
                    </div>)
                        : ""}
                    {activeInnerTab == 2 ?
                    (<div className="settings-page__preview-data">
                        <h3 className="preview-data__title">Предпросмотр</h3>
                        <div className="operations__table">
                            <div className="operations__table-header">
                                <h3 className="operations__table-header-title">ID</h3>
                                <h3 className="operations__table-header-title">Адрес</h3>
                                <h3 className="operations__table-header-title">Оператор</h3>
                                <h3 className="operations__table-header-title">Тип</h3>
                                <h3 className="operations__table-header-title">Продукты</h3>
                                <h3 className="operations__table-header-title">Описание</h3>
                                <h3 className="operations__table-header-title">Дата</h3>
                            </div>
                            <div className="operations__table-body">
                                <OperationRows data={data} rows={operationRows} />
                            </div>
                        </div>
                    </div>) : ''}
                    </>) : ""
                }
                {activeTab == 1 ? (
                    <>
                        <div className="settings-page__kpi-field">
                            <div className="settings-page__kpi-field-header">
                                <svg className="settings-page__kpi-field-header-svg">
                                    <use></use>
                                </svg>
                                <div className="settings-page__kpi-field-header-text">
                                    <h3 className="settings-page__kpi-field-header-title">
                                        Средняя загрузка в часы пик
                                    </h3>
                                    <p className="settings-page__kpi-field-header-description">
                                        Средняя загрузка за выбранные рабочие часы
                                    </p>
                                </div>
                            </div>
                            <div className="settings-page__kpi-field-inputs">
                                <label className="settings-page__kpi-field-label">
                                    Начало
                                    <input type="time" className="settings-page__kpi-field-input"></input>
                                </label>
                                <label className="settings-page__kpi-field-label">
                                    Окончание
                                    <input type="time" className="settings-page__kpi-field-input"></input>
                                </label>
                                <label className="settings-page__kpi-field-label">
                                    Целевое значение
                                    <select className="settings-page__kpi-field-input">
                                        <option className="settings-page__kpi-field-option" disabled>
                                            Выберите целевое значение
                                        </option>
                                        <option className="settings-page__kpi-field-option">
                                            {'< 45%'}
                                        </option>
                                        <option className="settings-page__kpi-field-option">
                                            {'< 55%'}
                                        </option>
                                        <option className="settings-page__kpi-field-option">
                                            {'< 65%'}
                                        </option>
                                        <option className="settings-page__kpi-field-option">
                                            {'< 75%'}
                                        </option>
                                         <option className="settings-page__kpi-field-option">
                                            {'< 85%'}
                                        </option>
                                    </select>
                                </label>
                            </div>

                        </div>
                        <div className="settings-page__kpi-field">
                            <div className="settings-page__kpi-field-header">
                                <svg className="settings-page__kpi-field-header-svg">
                                    <use></use>
                                </svg>
                                <div className="settings-page__kpi-field-header-text">
                                    <h3 className="settings-page__kpi-field-header-title">
                                        Доля перегруженных интервалов
                                    </h3>
                                    <p className="settings-page__kpi-field-header-description">
                                        Доля рабочих часов, в которых число операций превышает мощность ПВЗ
                                    </p>
                                </div>
                            </div>
                            <div className="settings-page__kpi-field-input-text">
                                <label className="settings-page__kpi-field-label">
                                    Целевое значение
                                    <select className="settings-page__kpi-field-input">
                                        <option className="settings-page__kpi-field-option" disabled>
                                            Выберите целевое значение
                                        </option>
                                        <option className="settings-page__kpi-field-option">
                                            {'< 45%'}
                                        </option>
                                        <option className="settings-page__kpi-field-option">
                                            {'< 55%'}
                                        </option>
                                        <option className="settings-page__kpi-field-option">
                                            {'< 65%'}
                                        </option>
                                        <option className="settings-page__kpi-field-option">
                                            {'< 75%'}
                                        </option>
                                        <option className="settings-page__kpi-field-option">
                                            {'< 85%'}
                                        </option>
                                    </select>
                                </label>
                                <p className="settings-page__kpi-field-text">Час считается перегруженным при загрузе выше 100%</p>
                            </div>

                        </div>
                        <div className="settings-page__action-group-footer">
                            <SecondaryButtonMedium title="Отменить" disabled></SecondaryButtonMedium>
                            <PrimaryButtonMedium title="Сохранить изменения" disabled />
                        </div>
                    </>
                ) : ""}
            </section>
        </div>
    );
}