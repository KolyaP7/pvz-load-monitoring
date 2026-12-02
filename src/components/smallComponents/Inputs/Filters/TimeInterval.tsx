import './TimeInterval.css'

interface TimeIntervalProps{
    timeArray: string[]
}

export default function TimeInterval({timeArray}: TimeIntervalProps){
    return (
        <div className="time-interval">
            <select defaultValue="Интервал" className="time-interval__select">
                <option disabled> Выберите временной интервал</option>
                {timeArray.map((pvzId, index) => (
                    <option
                    key={index}>
                    {pvzId}
                    </option>
                ))}
            </select>
        </div>
    );
}