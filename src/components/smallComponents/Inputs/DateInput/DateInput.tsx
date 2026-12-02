import './DateInput.css'
import { useState, useRef } from 'react';

interface DateInputProps{
    initialDate?: Date;
    setFirstDay: (firstDay: Date) => void,
    setLastDay?: (lastDay: Date) => void;

}

export default function DateInput({initialDate, setFirstDay, setLastDay}: DateInputProps){
    const [selection, setSelection] = useState<Date>();
    const start = selection ?? (initialDate && mondayOf(initialDate));
    const inputRef = useRef<HTMLInputElement>(null);

    function selectWeek(date: Date) {
        setSelection(date);
        setFirstDay(date);
        setLastDay?.(shiftDays(date, 6));
    }

    function changeWeek(direction: -1 | 1) {
        selectWeek(shiftDays(start ?? mondayOf(new Date()), direction * 7));
    }

    function openPicker() {
        const input = inputRef.current;
        if (input?.showPicker) input.showPicker();
        else input?.focus();
    }

    return (
        <div className="date-input-container">
            <input
            ref={inputRef}
            className="date-input-container__native"
            value={start ? weekValue(start) : ""}
            aria-label="Неделя"
            onChange={(event) => {
                const match = /^(\d{4})-W(\d{2})$/.exec(event.target.value);
                if (match) selectWeek(shiftDays(firstWeekOf(Number(match[1])), (Number(match[2]) - 1) * 7));
            }}
            type="week" />
            <div className="date-input-container__custom">
                <button type="button" className="date-input-container__arrow" aria-label="Предыдущая неделя"
                    onClick={() => changeWeek(-1)}>‹</button>
                <button type="button" className="date-input-container__picker" aria-label="Выбрать неделю в календаре"
                    onClick={openPicker}>
                <svg  width="23" height="24" viewBox="0 0 23 24" fill="#a1a1aa" stroke="#a1a1aa" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20.3077 1.84615H17.5385V0.923077C17.5385 0.678262 17.4412 0.443473 17.2681 0.270363C17.095 0.0972524 16.8602 0 16.6154 0C16.3706 0 16.1358 0.0972524 15.9627 0.270363C15.7896 0.443473 15.6923 0.678262 15.6923 0.923077V1.84615H6.46154V0.923077C6.46154 0.678262 6.36429 0.443473 6.19118 0.270363C6.01806 0.0972524 5.78328 0 5.53846 0C5.29365 0 5.05886 0.0972524 4.88575 0.270363C4.71264 0.443473 4.61538 0.678262 4.61538 0.923077V1.84615H1.84615C1.35652 1.84615 0.886947 2.04066 0.540726 2.38688C0.194505 2.7331 0 3.20268 0 3.69231V22.1538C0 22.6435 0.194505 23.1131 0.540726 23.4593C0.886947 23.8055 1.35652 24 1.84615 24H20.3077C20.7973 24 21.2669 23.8055 21.6131 23.4593C21.9593 23.1131 22.1538 22.6435 22.1538 22.1538V3.69231C22.1538 3.20268 21.9593 2.7331 21.6131 2.38688C21.2669 2.04066 20.7973 1.84615 20.3077 1.84615ZM20.3077 7.38462H1.84615V3.69231H4.61538V4.61538C4.61538 4.8602 4.71264 5.09499 4.88575 5.2681C5.05886 5.44121 5.29365 5.53846 5.53846 5.53846C5.78328 5.53846 6.01806 5.44121 6.19118 5.2681C6.36429 5.09499 6.46154 4.8602 6.46154 4.61538V3.69231H15.6923V4.61538C15.6923 4.8602 15.7896 5.09499 15.9627 5.2681C16.1358 5.44121 16.3706 5.53846 16.6154 5.53846C16.8602 5.53846 17.095 5.44121 17.2681 5.2681C17.4412 5.09499 17.5385 4.8602 17.5385 4.61538V3.69231H20.3077V7.38462Z"/>
                </svg>
                <span className="date-input-container__label">{start ? formatWeek(start) : "Выберите неделю"}</span>
                </button>
                <button type="button" className="date-input-container__arrow" aria-label="Следующая неделя"
                    onClick={() => changeWeek(1)}>›</button>
            </div>
        </div>
    );
}

function formatWeek(start: Date) {
    const end = shiftDays(start, 6);
    const fmt = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", timeZone: "UTC" });
    return `${fmt.format(start)} – ${fmt.format(end)} ${end.getUTCFullYear()}`;
}


function shiftDays(date: Date, count: number) {
    const result = new Date(date);
    result.setUTCDate(result.getUTCDate() + count);
    return result;
}

function mondayOf(date: Date) {
    const midnight = new Date(date);
    midnight.setUTCHours(0, 0, 0, 0);
    return shiftDays(midnight, -((midnight.getUTCDay() + 6) % 7));
}

function firstWeekOf(year: number) {
    return mondayOf(new Date(Date.UTC(year, 0, 4)));
}

function weekValue(start: Date) {
    const year = shiftDays(start, 3).getUTCFullYear();
    const week = 1 + Math.round((start.getTime() - firstWeekOf(year).getTime()) / 604800000);
    return `${year}-W${String(week).padStart(2, "0")}`;
}
