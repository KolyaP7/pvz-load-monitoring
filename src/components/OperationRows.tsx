import { useState } from 'react';
import { formatTimestamp, type DashboardData, type Operation } from '../data/dashboard.ts';
import OperationRow from './OperationRow.tsx';
import GhostButtonMedium from './smallComponents/Buttons/Ghost/GhostButtonMedium.tsx';

export default function OperationRows({ data, rows }: { data: DashboardData; rows: Operation[] }) {
  const [page, setPage] = useState(0);
  const pageSize = 50;
  const pages = Math.ceil(rows.length / pageSize);
  const current = Math.max(0, Math.min(page, pages - 1));
  const points = new Map(data.pvz.map(point => [point.id, point]));

  if (!rows.length) return <p>Операций нет.</p>;
  return <>
    {rows.slice(current * pageSize, (current + 1) * pageSize).map(row =>
      <OperationRow key={row.id} id={row.sourceId ?? row.id} address={points.get(row.pvzId)?.address ?? '—'}
        operator="—" type={row.type} products={[]} description="—" time={formatTimestamp(row.timestamp)} link="/" />)}
    {pages > 1 && <div>
      {current > 0 && <span onClick={() => setPage(current - 1)}><GhostButtonMedium title="Назад" isActive={false} /></span>}
      <span>{current + 1} из {pages} · {rows.length.toLocaleString('ru-RU')} операций</span>
      {current + 1 < pages && <span onClick={() => setPage(current + 1)}><GhostButtonMedium title="Далее" isActive={false} /></span>}
    </div>}
  </>;
}
