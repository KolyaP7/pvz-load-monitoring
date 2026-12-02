import { type DashboardData, downloadCsv, initialWeek, daysOfWeek, inDateRange, pointCode } from '../data/dashboard.ts';
import Header from '../components/Navigation.tsx';
import OperationRows from '../components/OperationRows.tsx';
import NotificationList from '../components/NotificationList.tsx';
import RegionFilterUnique from '../components/smallComponents/Inputs/Filters/RegionFilterUnique.tsx';
import PvzFilterUnique from '../components/smallComponents/Inputs/Filters/PvzFilterUnique.tsx';
import OperationTypesFilter from '../components/smallComponents/Inputs/Filters/OperationTypesFilter.tsx';
import DateInput from '../components/smallComponents/Inputs/DateInput/DateInput.tsx';
import PrimaryButtonMedium from '../components/smallComponents/Buttons/Primary/PrimaryButtonMedium.tsx';
import GhostButtonMedium from '../components/smallComponents/Buttons/Ghost/GhostButtonMedium.tsx'
import SearchField from '../components/smallComponents/Inputs/SearchInput/SearchInput.tsx';
import  { links } from '../constants/HeaderLinksLogin.tsx';
import { useState } from 'react';
import './OperationsPage.css';
export default function OperationsPage({ data }: { data: DashboardData }) {
    const [firstDay, setFirstDay] = useState(() => initialWeek(data));
    const weekDays = daysOfWeek(firstDay);
    const lastDay = weekDays[6];
    const regions = data.regions.map(region => region.name);
    const [region, setRegion] = useState('');
    const points = data.pvz.filter(point => !region || data.regions.find(row => row.id === point.regionId)?.name === region);
    const pvzArray = points.map(pointCode);
    const [selectedPvz, setSelectedPvz] = useState('');
    const point = points.find(point => pointCode(point) === selectedPvz) ?? points[0];
    const operationsArray = [...new Set(data.operations.map(row => row.type))];
    const [selectedOperations, setSelectedOperations] = useState(operationsArray);
    const [activeTab, setActiveTab] = useState(0);
    const [search, setSearch] = useState('');
    const handleClick_1 = () => setActiveTab(0);
    const handleClick_2 = () => setActiveTab(1);
    const rows = data.operations.filter(row => row.pvzId === point?.id && selectedOperations.includes(row.type)
        && row.timestamp && inDateRange(row.timestamp.slice(0, 10), firstDay, lastDay)
        && (!search || `${row.sourceId ?? row.id} ${point?.address} ${row.type}`.toLowerCase().includes(search.toLowerCase())))
        .sort((a, b) => (b.timestamp ?? '').localeCompare(a.timestamp ?? ''));
    const exportRows = () => downloadCsv('Operations.csv', ['operation_id', 'pvz_id', 'timestamp', 'type'],
        rows.map(row => [row.sourceId ?? row.id, point ? pointCode(point) : row.pvzId, row.timestamp, row.type]));
    return (
                <div className="page operations-page">
                    <Header
                    links={links}></Header>
                    <section className="page__content operations__content">
                        <div className="operations-page__header">
                            <h1 className="operations__title">Операции</h1>
                            {activeTab === 0 && <PrimaryButtonMedium title="Экспорт CSV" onClick={exportRows} />}
                        </div>
                        <div className="operations-page__action-group">
                            <span onClick={handleClick_1}>
                                <GhostButtonMedium title="Журнал операций" isActive={activeTab == 0}></GhostButtonMedium>
                            </span>
                            <span onClick={handleClick_2}>
                                <GhostButtonMedium title="Ошибки импорта" isActive={activeTab == 1}></GhostButtonMedium>
                            </span>
                            {activeTab === 0 && <SearchField value={search} onChange={setSearch} />}

                        </div>

                        {activeTab === 0 && <div className="analytics-page__filters-grid">
                            <DateInput
                            initialDate={firstDay} setFirstDay={setFirstDay}
                            ></DateInput>
                            <RegionFilterUnique
                            regionsArray={regions} selectedRegion={region} setSelectedRegion={setRegion}
                            ></RegionFilterUnique>
                            <PvzFilterUnique
                            pvzArray={pvzArray}
                            selectedPvz={point ? pointCode(point) : ""}
                            setSelectedPvz={setSelectedPvz}></PvzFilterUnique>
                            <OperationTypesFilter
                            operationsArray={operationsArray}
                            selectedOperations={selectedOperations}
                            setSelectedOperations={setSelectedOperations}
                            ></OperationTypesFilter>
                        </div>}
                        {activeTab === 0 ? (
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
                                <OperationRows key={`${selectedPvz}/${region}/${firstDay}/${selectedOperations.join()}/${search}`} data={data} rows={rows} />
                            </div>
                        </div>
                        ) : (
                            <NotificationList notices={data.notifications.filter(notice => notice.type === 'IMPORT_FAILED')}
                                emptyMessage="Ошибок импорта нет." />
                        )}

                    </section>
                </div>
            );
}