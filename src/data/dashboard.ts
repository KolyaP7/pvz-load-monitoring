export type DashboardData = {
  user: { id: number; login: string; name: string; lastName: string; email: string; role: string; regionId: number };
  pvz: PickupPoint[];
  regions: { id: number; name: string }[];
  schedule: WorkDay[];
  operations: Operation[];
  notifications: Notice[];
};

export type PickupPoint = { id: number; code: string | null; regionId: number; address: string; capacityPerHour: string };
export type WorkDay = { id: number; pvzId: number; date: string | null; openTime: string; closeTime: string; closed: boolean };
export type Operation = { id: number; sourceId: number | null; pvzId: number; timestamp: string | null; type: string };
export type Notice = {
  id: number; type: string | null; level: 'ERROR' | 'WARNING' | null; title: string | null; text: string | null; occurredAt: string | null;
  createdAt: string | null; readAt: string | null; details: string | null;
};

export const scheduleColumns = ['pvz_id', 'date', 'weekday', 'open_time', 'close_time', 'is_closed'];
export const pointCode = (point: PickupPoint) => point.code ?? String(point.id);
export const pointJournalPath = (code: string) => `/operations/pvz/${encodeURIComponent(code)}`;
// Source IDs and local database IDs can overlap.
export const operationKey = (row: Operation) => row.sourceId == null ? `local-${row.id}` : String(row.sourceId);
export const operationLabels: Record<string, string> = { IN: 'Приём', OUT: 'Выдача', RETURN: 'Возврат' };

export function formatDate(date: string | null) {
  return date ? date.slice(0, 10).split('-').reverse().join('.') : '—';
}

export function formatTimestamp(timestamp: string | null) {
  if (!timestamp) return '—';
  const time = timestamp.slice(11).match(/^\d{2}:\d{2}(?::\d{2})?/)?.[0];
  return time ? `${formatDate(timestamp)} ${time}` : formatDate(timestamp);
}

export function summarizeLoad(data: DashboardData) {
  const operationCounts = new Map<string, number>();
  for (const { timestamp, pvzId } of data.operations) {
    if (!timestamp) continue;
    const key = `${pvzId}/${timestamp.slice(0, 13)}`;
    operationCounts.set(key, (operationCounts.get(key) ?? 0) + 1);
  }
  const capacities = new Map(data.pvz.map(point => [point.id, Number(point.capacityPerHour) || 0]));
  const hours = [];
  const days = [];
  for (const workDay of data.schedule) {
    const { date, pvzId, closed, openTime, closeTime } = workDay;
    if (!date) continue;
    const start = closed ? 0 : minutesSinceMidnight(openTime);
    const end = closed ? 0 : minutesSinceMidnight(closeTime);
    const daily = { pvzId, date, operations: 0, capacity: 0, overloadedHours: 0 };
    for (let hour = 0; hour < 24; hour++) {
      const hourText = String(hour).padStart(2, '0');
      const operations = operationCounts.get(`${pvzId}/${date}T${hourText}`) ?? 0;
      const minute = hour * 60;
      const openMinutes = Math.max(0, Math.min(end, minute + 60) - Math.max(start, minute));
      const capacity = (capacities.get(pvzId) ?? 0) * openMinutes / 60;
      const overloaded = capacity > 0 && operations > capacity;
      hours.push({ pvzId, date, time: `${hourText}:00`, operations, capacity, overloaded, open: openMinutes > 0 });
      daily.operations += operations;
      daily.capacity += capacity;
      daily.overloadedHours += Number(overloaded);
    }
    days.push(daily);
  }
  days.sort((a, b) => a.date.localeCompare(b.date) || a.pvzId - b.pvzId);
  return { hours, days };
}

function minutesSinceMidnight(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function initialWeek(data: DashboardData) {
  const first = data.schedule.flatMap(day => day.date ? [day.date] : []).sort()[0];
  const start = first ? new Date(first + 'T00:00:00Z') : new Date();
  start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7);
  return start;
}

export function selectedWeek(data: DashboardData, week: string | null) {
  const start = week && new Date(`${week}T00:00:00Z`);
  return start && start.getUTCDay() === 1 && dateKey(start) === week ? start : initialWeek(data);
}

export function daysOfWeek(start: Date) {
  return Array.from({ length: 7 }, (_, offset) => {
    const day = new Date(start);
    day.setUTCDate(day.getUTCDate() + offset);
    return day;
  });
}

export function inDateRange(date: string, start: Date, end: Date) {
  return date >= dateKey(start) && date <= dateKey(end);
}

export function loadPercent(operations: number, capacity: number) {
  return capacity > 0 ? Math.round(10000 * operations / capacity) / 100 : null;
}

export function isCalendarOverload(percent: number | null) {
  return percent !== null && percent >= 106;
}

export function overloadedPickupPointCount(days: { pvzId: number; operations: number; capacity: number }[]) {
  return new Set(days.filter(day => isCalendarOverload(loadPercent(day.operations, day.capacity)))
    .map(day => day.pvzId)).size;
}

export function averageLoad(rows: { operations: number; capacity: number }[]) {
  return loadPercent(rows.reduce((sum, row) => sum + row.operations, 0), rows.reduce((sum, row) => sum + row.capacity, 0));
}

export function rate(numerator: number, denominator: number) {
  return denominator ? Math.round(numerator / denominator * 100) : 0;
}

export function scheduleForWeek(data: DashboardData, code: string, week: Date[]) {
  const point = data.pvz.find(point => pointCode(point) === code);
  return week.map(day => {
    const row = data.schedule.find(row => row.pvzId === point?.id && row.date === dateKey(day));
    return row && { openTime: row.openTime, closeTime: row.closeTime, isWeekend: row.closed };
  });
}

export function downloadCsv(name: string, header: string[], rows: (string | number | null)[][]) {
  const lines = [header, ...rows].map(row => row.map(value => {
    const escaped = String(value ?? '').replace(/^[=+\-@\t\r]/, char => "'" + char);
    return '"' + escaped.replaceAll('"', '""') + '"';
  }).join(','));
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
