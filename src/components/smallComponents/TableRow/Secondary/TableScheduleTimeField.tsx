import './TableScheduleTimeField.css'

interface TableScheduleTimeFieldProps{
    time: string
}

export default function TableScheduleTimeField({time}: TableScheduleTimeFieldProps){
    return (
        <div className="table-schedule-time-field">
            <h3>{time}</h3>
        </div>
    );
}