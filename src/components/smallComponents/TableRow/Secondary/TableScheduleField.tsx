import './TableScheduleField.css'

interface TableScheduleFieldProps{
    openTime?: string,
    closeTime?: string,
    isWeekend?: boolean
}

export default function TableScheduleField({openTime, closeTime, isWeekend}: TableScheduleFieldProps){
    return (
        <div className="table-schedule-field">
            {openTime?.length && closeTime?.length ? (
                <>
                <p className="table-schedule-field__open-time">С {openTime}</p>
                <p className="table-schedule-field__close-time">До {closeTime}</p>
                </>
            ) : ""}
            {isWeekend == true ? (
                <p className="table-schedule-field__weekend">Не рабочий день</p>
            ) : ""}

            

        </div>
    );
}