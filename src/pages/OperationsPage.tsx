import { type DashboardData, dateKey, downloadCsv, selectedWeek, daysOfWeek, inDateRange, pointCode, pointJournalPath } from '../data/dashboard.ts';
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
import { useLayoutEffect, useState } from 'react';
import { Link, NavLink, useParams, useSearchParams } from 'react-router';
import './OperationsPage.css';
export default function OperationsPage({ data }: { data: DashboardData }) {
    const [params, setParams] = useSearchParams();
    const { pvzCode } = useParams();
    const pointView = pvzCode !== undefined;
    useLayoutEffect(() => {
        if (pvzCode) window.scrollTo(0, 0);
    }, [pvzCode]);
    function setFilter(name: string, value: string | null) {
        const next = new URLSearchParams(params);
        next.delete('page');
        if (value === null) next.delete(name);
        else next.set(name, value);
        setParams(next, { replace: true });
    }

    const firstDay = selectedWeek(data, params.get('week'));
    const weekDays = daysOfWeek(firstDay);
    const lastDay = weekDays[6];
    const regions = data.regions.map(region => region.name);
    const region = pointView ? '' : params.get('region') ?? '';
    const points = data.pvz.filter(point => !region || data.regions.find(row => row.id === point.regionId)?.name === region);
    const pvzArray = points.map(pointCode);
    const selectedPvz = pvzCode ?? params.get('pvz') ?? '';
    const point = points.find(point => pointCode(point) === selectedPvz) ?? (pointView ? undefined : points[0]);
    const dashboardParams = new URLSearchParams({ week: dateKey(firstDay) });
    params.getAll('show').forEach(id => dashboardParams.append('show', id));
    const tabParams = new URLSearchParams(params);
    tabParams.delete('page');
    const operationsArray = [...new Set(data.operations.map(row => row.type))];
    const selectedOperations = params.get('types')?.split(',').filter(Boolean) ?? operationsArray;
    const [activeTab, setActiveTab] = useState(0);
    const search = params.get('q') ?? '';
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
                        {pointView && <Link className="operations-page__back" to={`/?${dashboardParams}`} replace>
                            ← К дашборду
                        </Link>}
                        <div className="operations-page__header">
                            <h1 className="operations__title">
                                {pointView ? (point ? `Операции ПВЗ ${pvzCode}` : 'ПВЗ недоступен') : 'Операции'}
                            </h1>
                            {activeTab === 0 && point && <PrimaryButtonMedium title="Экспорт CSV" onClick={exportRows} />}
                        </div>
                        {pointView ? <>
                            <title>{point ? `Операции ПВЗ ${pvzCode} · PVZ analytics` : 'ПВЗ недоступен'}</title>
                            <p className="operations-page__address">
                                {point ? point.address : 'Проверьте код пункта выдачи или выберите доступный ПВЗ.'}
                            </p>
                            <nav className="operations-page__points" aria-label="Операции по ПВЗ">
                                {points.map(item => <NavLink key={item.id} replace
                                    title={item.address} to={{ pathname: pointJournalPath(pointCode(item)), search: tabParams.toString() }}>
                                    ПВЗ {pointCode(item)}
                                </NavLink>)}
                            </nav>
                        </> : <div className="operations-page__action-group">
                            <span onClick={handleClick_1}>
                                <GhostButtonMedium title="Журнал операций" isActive={activeTab == 0}></GhostButtonMedium>
                            </span>
                            <span onClick={handleClick_2}>
                                <GhostButtonMedium title="Ошибки импорта" isActive={activeTab == 1}></GhostButtonMedium>
                            </span>
                            {activeTab === 0 && <SearchField value={search} onChange={value => setFilter('q', value || null)} />}

                        </div>}

                        {activeTab === 0 && (!pointView || point) && <div className={pointView ? 'operations-page__point-filters' : 'analytics-page__filters-grid'}>
                            <DateInput
                            initialDate={firstDay} setFirstDay={date => setFilter('week', dateKey(date))}
                            ></DateInput>
                            {!pointView && <>
                            <RegionFilterUnique
                            regionsArray={regions} selectedRegion={region} setSelectedRegion={value => setFilter('region', value || null)}
                            ></RegionFilterUnique>
                            <PvzFilterUnique
                            pvzArray={pvzArray}
                            selectedPvz={point ? pointCode(point) : ""}
                            setSelectedPvz={value => setFilter('pvz', value)}></PvzFilterUnique>
                            </>}
                            <OperationTypesFilter
                            operationsArray={operationsArray}
                            selectedOperations={selectedOperations}
                            setSelectedOperations={update => {
                                const types = typeof update === 'function' ? update(selectedOperations) : update;
                                setFilter('types', types.join(','));
                            }}
                            ></OperationTypesFilter>
                            {pointView && <SearchField value={search} onChange={value => setFilter('q', value || null)} />}
                        </div>}
                        {pointView && !point ? null : activeTab === 0 ? (
                        <OperationRows data={data} rows={rows} />
                        ) : (
                            <NotificationList notices={data.notifications.filter(notice => notice.type === 'IMPORT_FAILED')}
                                emptyMessage="Ошибок импорта нет." />
                        )}

                    </section>
                </div>
            );
}
