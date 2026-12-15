import { useRef, useState } from 'react';
import type { DashboardData } from '../data/dashboard.ts';
import PrimaryButtonMedium from './smallComponents/Buttons/Primary/PrimaryButtonMedium.tsx';
import SecondaryButtonMedium from './smallComponents/Buttons/Secondary/SecondaryButtonMedium.tsx';

type ImportKind = 'schedule' | 'pvz' | 'operations';
type Preview = { codes: string[]; before: number; after: number; token: string };
type Props = {
    kind: ImportKind;
    name: string;
    count: number;
    onImported: (data: DashboardData, filename: string) => void;
};

class ValidationError extends Error {
    details: string[];

    constructor(message: string, details: string[] = []) {
        super(message);
        this.details = details;
    }
}

async function upload<T>(kind: ImportKind, file: File, token?: string): Promise<T> {
    const body = new FormData();
    body.append('file', file);
    let response: Response;
    try {
        response = await fetch(`/api/import/${kind}`, {
            method: 'POST',
            headers: token ? { 'X-Import-Preview': token } : {},
            body,
        });
    } catch {
        throw new Error(token ? 'Нет ответа от сервера. Обновите страницу и проверьте данные.'
            : 'Не удалось загрузить файл. Проверьте соединение и повторите попытку.');
    }
    if (response.status === 401) throw new Error('Сеанс завершён. Войдите в систему заново.');
    if (response.status === 413) throw new Error('Размер файла не должен превышать 5 МБ.');
    if (!response.ok) {
        const error = await response.json().catch(() => null);
        if (response.status === 400 && error?.message) throw new ValidationError(error.message, error.details);
        throw new Error('Не удалось обработать файл. Проверьте формат CSV и повторите попытку.');
    }
    return response.json();
}

export default function CsvReplacement({ kind, name, count, onImported }: Props) {
    const picker = useRef<HTMLInputElement>(null);
    const dialog = useRef<HTMLDialogElement>(null);
    const [selection, setSelection] = useState<{ file: File; preview: Preview } | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [success, setSuccess] = useState('');

    async function check(file: File) {
        setError(null);
        setSuccess('');
        if (!/\.csv$/i.test(file.name)) return setError(new Error('Выберите файл с расширением .csv.'));
        if (file.size > 5 * 1024 * 1024) return setError(new Error('Размер файла не должен превышать 5 МБ.'));
        if (!file.size) return setError(new Error('Файл пуст. Заполните шаблон и попробуйте ещё раз.'));
        setBusy(true);
        try {
            const preview = await upload<Preview>(kind, file);
            setSelection({ file, preview });
            dialog.current?.showModal();
        } catch (reason) {
            setError(reason instanceof Error ? reason : new Error('Не удалось проверить файл.'));
        } finally {
            setBusy(false);
        }
    }

    async function confirmImport() {
        if (!selection || busy) return;
        setBusy(true);
        try {
            const updated = await upload<DashboardData>(kind, selection.file, selection.preview.token);
            onImported(updated, selection.file.name);
            setSuccess(`Файл «${selection.file.name}» загружен. Обработано строк — ${selection.preview.after}.`);
        } catch (reason) {
            setError(reason instanceof Error ? reason : new Error('Не удалось заменить данные.'));
        } finally {
            setBusy(false);
            dialog.current?.close();
            setSelection(null);
        }
    }

    return <>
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
                    <h3>{name}</h3>
                    <p>Записей в базе — {count.toLocaleString('ru-RU')}</p>
                </div>
            </div>
            <input ref={picker} type="file" accept=".csv,text/csv" hidden aria-label="Выбрать файл CSV"
                onChange={event => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = '';
                    if (file) void check(file);
                }} />
            <button type="button" className="ghost-button-medium" disabled={busy}
                onClick={() => picker.current?.click()}>
                {busy && !selection ? 'Проверяем файл…' : 'Заменить файл'}
            </button>
        </div>
        <p className="csv-import__hint">
            CSV в кодировке UTF-8, до 5 МБ. Разделитель — запятая или точка с запятой.<br />
            {kind === 'operations' && <>
                Типы операций — IN, OUT, RETURN. Укажите доступный ПВЗ и дату с рабочим расписанием.<br />
                Время операции — с момента открытия и до закрытия, не включая его. Пример для UTC+3 — 2026-11-17T09:05:07+03:00.
            </>}
            {kind === 'schedule' && <>
                Дата — ГГГГ-ММ-ДД. День недели (weekday) должен соответствовать дате, от 0 (пн) до 6 (вс).
                Если столбца нет, день определится по дате.<br />
                В рабочий день (is_closed = 0) укажите время в формате ЧЧ:ММ. Открытие должно быть раньше закрытия.
                Для выходного (is_closed = 1) оставьте оба поля времени пустыми.
            </>}
            {kind === 'pvz' && 'Можно изменить адрес и мощность доступных ПВЗ. Укажите текущие ID и название региона.'}
        </p>
        {error && <div className="csv-import__error" role="alert">
            {error instanceof ValidationError && <strong>Файл не загружен. Данные не изменены.</strong>}
            <div>{error.message}</div>
            {error instanceof ValidationError && error.details.length > 0 &&
                <ul tabIndex={0} aria-label="Ошибки в строках CSV">
                    {error.details.map(detail => <li key={detail}>{detail}</li>)}
                </ul>}
        </div>}
        {success && <p className="csv-import__success" role="status">{success}</p>}
        <dialog ref={dialog} className="csv-import__dialog" aria-labelledby="csv-title"
            onCancel={event => {
                if (busy) event.preventDefault();
                else setSelection(null);
            }}>
            <h3 id="csv-title">Подтвердите замену данных</h3>
            {selection && <>
                <p className="csv-import__name">{selection.file.name}</p>
                <p>ПВЗ {selection.preview.codes.join(', ')}</p>
                {kind === 'pvz' ? <p>Обновятся адреса и мощности указанных ПВЗ. Привязка к регионам сохранится.</p>
                    : <p>Файл полностью заменит {kind === 'operations' ? 'операции' : 'расписание'} указанных ПВЗ
                        за все даты. Записи, которых нет в файле, будут удалены.</p>}
                <p>Изменения увидят все пользователи с доступом к этим ПВЗ.</p>
                <div className="csv-import__counts">
                    <span>Сейчас <b>{selection.preview.before.toLocaleString('ru-RU')}</b></span>
                    <span>После замены <b>{selection.preview.after.toLocaleString('ru-RU')}</b></span>
                </div>
                <div className="csv-import__actions">
                    <SecondaryButtonMedium title="Отмена" disabled={busy}
                        handleSubmit={() => { dialog.current?.close(); setSelection(null); }} />
                    <PrimaryButtonMedium title={busy ? 'Сохраняем…' : 'Заменить данные'} disabled={busy}
                        onClick={confirmImport} />
                </div>
            </>}
        </dialog>
    </>;
}
