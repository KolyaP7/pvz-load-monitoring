import './TableScheduleFieldMain.css'

interface TableScheduleFieldMainProps{
    date?: Date,
    title?: string,
    small?: boolean
}

export default function TableScheduleFieldMain({title, date, small = false}: TableScheduleFieldMainProps){
    return (
        <div id="table-schedule-field-main" className="table-schedule-field-main" style={ small ? {maxHeight: '50px'} : {}}>
            {title ? <h3>{title}</h3> : ""}
            {date && !small? (
            <>
            <h3 className="table-schedule-field-main__weekday">
                {date.toLocaleDateString('ru-RU', {
                weekday: "long",
                timeZone: "UTC",
                })}
                ,
            </h3>
            <p className="table-schedule-field-main__day-month">
                {date.toLocaleDateString('ru-RU', {
                day: "numeric",
                month: "long",
                timeZone: "UTC",
                })}
            </p>
            </>
            ): ""}
            {date && small? (
            <>
            <h3 className="table-schedule-field-main__weekday">
                {date.toLocaleDateString('ru-RU', {
                weekday: "short",
                timeZone: "UTC",
                })}
                ,
            </h3>
            <p className="table-schedule-field-main__day-month">
                {date.toLocaleDateString('ru-RU', {
                day: "numeric",
                month: "short",
                timeZone: "UTC",
                })}
            </p>
            </>
            ): ""}

        </div>
    );
}