import { useLayoutEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { formatTimestamp, operationKey, type DashboardData, type Operation } from '../data/dashboard.ts';
import OperationRow from './OperationRow.tsx';
import './OperationRows.css';

const pageSizes = [5, 10, 20, 50, 100];
const pageSizeKey = 'pvz.operations.pageSize';
const columns = ['ID', 'Адрес', 'Оператор', 'Тип', 'Продукты', 'Описание', 'Дата'];

function readPageSize() {
  try {
    const saved = Number(localStorage.getItem(pageSizeKey));
    if (pageSizes.includes(saved)) return saved;
  } catch {
    // Browser storage may be disabled.
  }
  return 10;
}

function pageNumbers(current: number, total: number) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, null, total];
  if (current >= total - 3) return [1, null, total - 4, total - 3, total - 2, total - 1, total];
  return [1, null, current - 1, current, current + 1, null, total];
}

export default function OperationRows({ data, rows }: { data: DashboardData; rows: Operation[] }) {
  const [params, setParams] = useSearchParams();
  const [pageSize, setPageSize] = useState(readPageSize);
  const top = useRef<HTMLDivElement>(null);
  const requested = Number(params.get('page') ?? 1);
  const total = Math.ceil(rows.length / pageSize);
  const current = Number.isSafeInteger(requested) ? Math.max(1, Math.min(requested, total)) : 1;
  const start = (current - 1) * pageSize;
  const end = Math.min(start + pageSize, rows.length);
  const points = new Map(data.pvz.map(point => [point.id, point]));

  useLayoutEffect(() => {
    const header = top.current;
    if (header && header.getBoundingClientRect().top < 0) {
      header.scrollIntoView({ block: 'start' });
      header.focus({ preventScroll: true });
    }
  }, [current, pageSize]);

  function changePageSize(size: number) {
    setPageSize(size);
    try {
      localStorage.setItem(pageSizeKey, String(size));
    } catch {
      // The selected size still works for the current list.
    }
    if (params.has('page')) {
      const next = new URLSearchParams(params);
      next.delete('page');
      setParams(next, { replace: true });
    }
  }

  function setPage(page: number) {
    if (page === current || page < 1 || page > total) return;
    const next = new URLSearchParams(params);
    if (page === 1) next.delete('page');
    else next.set('page', String(page));
    setParams(next, { replace: true });
  }

  function pagination(label: string) {
    return <nav className="operation-pages" aria-label={label}>
      <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>Назад</button>
      {pageNumbers(current, total).map((page, index) => page === null
        ? <span key={`gap-${index}`} aria-hidden="true">…</span>
        : <button key={page} type="button" aria-label={`Страница ${page}`}
            aria-current={page === current ? 'page' : undefined}
            onClick={() => setPage(page)}>{page}</button>)}
      <button type="button" disabled={current === total} onClick={() => setPage(current + 1)}>Далее</button>
    </nav>;
  }

  const range = rows.length
    ? `Операции ${(start + 1).toLocaleString('ru-RU')}–${end.toLocaleString('ru-RU')} из ${rows.length.toLocaleString('ru-RU')}`
    : 'Операций нет.';

  function pageBar(above: boolean) {
    return <div className="operation-pages-bar" ref={above ? top : undefined} tabIndex={above ? -1 : undefined}>
      <label className="operation-page-size">
        На странице
        <select value={pageSize} onChange={event => changePageSize(Number(event.target.value))}>
          {pageSizes.map(size => <option key={size} value={size}>{size}</option>)}
        </select>
      </label>
      <p role={above ? 'status' : undefined}>{range}</p>
      {total > 1 && pagination(above ? 'Страницы операций над таблицей' : 'Страницы операций под таблицей')}
    </div>;
  }

  if (!rows.length) return pageBar(true);
  return <>
    {pageBar(true)}
    <div className="operations__table">
      <div className="operations__table-header">
        {columns.map(title => <h3 key={title} className="operations__table-header-title">{title}</h3>)}
      </div>
      <div className="operations__table-body">
        {rows.slice(start, end).map(row =>
          <OperationRow key={row.id} id={row.sourceId ?? row.id} address={points.get(row.pvzId)?.address ?? '—'}
            operator="—" type={row.type} products={[]} description="—" time={formatTimestamp(row.timestamp)}
            link={`/operations/${operationKey(row)}`} />)}
      </div>
    </div>
    {total > 1 && pageBar(false)}
  </>;
}
