import { useLayoutEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import Navigation from '../components/Navigation.tsx';
import { links } from '../constants/HeaderLinksLogin.tsx';
import {
    type DashboardData, type Operation, formatTimestamp, loadPercent, operationKey,
    operationLabels, pointCode, summarizeLoad,
} from '../data/dashboard.ts';
import './OperationPage.css';

function OperationDetails({ data, operation }: { data: DashboardData; operation: Operation }) {
    const { timestamp, type, pvzId } = operation;
    const point = data.pvz.find(row => row.id === pvzId);
    const region = data.regions.find(row => row.id === point?.regionId);
    const date = timestamp?.slice(0, 10);
    const schedule = data.schedule.find(row => row.pvzId === pvzId && row.date === date);
    const hours = schedule ? summarizeLoad({ ...data, schedule: [schedule] }).hours : [];
    const hour = hours.find(row => row.time.slice(0, 2) === timestamp?.slice(11, 13));
    const load = hour && loadPercent(hour.operations, hour.capacity);
    const maxCount = Math.max(1, ...hours.map(row => row.operations));
    const id = operation.sourceId ?? operation.id;

    return <>
        <title>{`Операция №${id} · PVZ analytics`}</title>
        <header className="operation-detail__header">
            <h1>Операция №{id}</h1>
            <span className="operation-detail__type" data-type={type}>{operationLabels[type] ?? type}</span>
        </header>
        <time dateTime={timestamp ?? undefined}>{formatTimestamp(timestamp)}</time>

        <div className="operation-detail__panels">
            <section>
                <h2>ПВЗ {point ? pointCode(point) : pvzId}</h2>
                <dl>
                    <div><dt>Адрес</dt><dd>{point?.address || '—'}</dd></div>
                    <div><dt>Регион</dt><dd>{region?.name ?? '—'}</dd></div>
                    <div>
                        <dt>Режим работы</dt>
                        <dd>{!schedule ? '—' : schedule.closed ? 'Выходной'
                            : `${schedule.openTime}–${schedule.closeTime}`}</dd>
                    </div>
                    <div><dt>Мощность</dt><dd>{point?.capacityPerHour ? `${point.capacityPerHour} оп./ч` : '—'}</dd></div>
                </dl>
            </section>
            {hour && <section>
                <h2>Загрузка ПВЗ за час</h2>
                <p className="operation-detail__interval">
                    {hour.time}–{String(Number(hour.time.slice(0, 2)) + 1).padStart(2, '0')}:00
                </p>
                <div className="operation-detail__metrics">
                    <strong>{load != null ? `${load.toLocaleString('ru-RU')}%` : '—'}</strong>
                    <span>Операций за час — {hour.operations}</span>
                </div>
                <figure className="operation-detail__chart">
                    <figcaption>Количество операций по часам</figcaption>
                    <div className="operation-detail__bars">
                        {hours.map(row => (
                            <div key={row.time} data-selected={row === hour}
                                title={`${row.time} · Операций за час — ${row.operations}`}>
                                <span style={{ height: `${100 * row.operations / maxCount}%` }} />
                            </div>
                        ))}
                    </div>
                    <div className="operation-detail__ticks" aria-hidden="true">
                        {['00', '04', '08', '12', '16', '20', '24'].map(label => <span key={label}>{label}</span>)}
                    </div>
                </figure>
            </section>}
        </div>
    </>;
}

export default function OperationPage({ data }: { data: DashboardData }) {
    const { operationId } = useParams();
    const operation = data.operations.find(row => operationKey(row) === operationId);
    const { state } = useLocation();
    const navigate = useNavigate();
    const fromPreview = state?.from === '/settings';

    useLayoutEffect(() => {
        window.scrollTo(0, 0);
    }, [operationId]);

    return <div className="page operation-detail">
        <Navigation links={links} />
        <main className="page__content">
            {fromPreview || state?.from === '/operations' || state?.from?.startsWith('/operations/pvz/')
                ? <button className="operation-detail__back" onClick={() => navigate(-1)}>
                    {fromPreview ? 'К предпросмотру' : 'К журналу операций'}
                </button>
                : <Link className="operation-detail__back" to="/operations">К журналу операций</Link>}
            {operation ? <OperationDetails data={data} operation={operation} /> : <>
                <h1>Операция не найдена</h1>
                <p>Проверьте номер операции и доступ к пункту выдачи.</p>
            </>}
        </main>
    </div>;
}
