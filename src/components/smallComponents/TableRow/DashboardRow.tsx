import './DashboardRow.css'
import PrimaryButtonSmall from '../Buttons/Primary/PrimaryButtonSmall';

interface DashboardRowProps{
    pvzId?: number,
    date?: Date,
    amountOperations?: number,
    capacity?: number,
    operationIn?: number,
    operationOut?: number,
    operationReturn?: number,

}

export default function DashboardRow({pvzId, date, amountOperations, capacity, operationIn, operationOut, operationReturn}: DashboardRowProps){
    return (
        <div className='dashboard-row'>
            <p className="dashboard-row__pvz-id-time">
                ПВЗ {pvzId} • {date?.toLocaleDateString('ru-RU', {
                weekday: "long",
                timeZone: "UTC",
                })}, {date?.toLocaleDateString('ru-RU', {
                day: "numeric",
                month: "long",
                timeZone: "UTC",
                })}
            </p>

            <p><span className="dashboard-row__bold-text">{amountOperations}<br></br></span> операций</p>
            <p> <span className="dashboard-row__bold-text">{capacity}<br></br></span> мощность</p>
            <div className="dashboard-row__operations-per-type">
                <p>Приемка <br></br><span className="dashboard-row__bold-text">{operationIn}</span></p>
                <p>Выдача <br></br><span className="dashboard-row__bold-text">{operationOut}</span></p>
                <p>Возврат <br></br><span className="dashboard-row__bold-text">{operationReturn}</span></p>
            </div>
            <PrimaryButtonSmall
            title="Показать операции"></PrimaryButtonSmall>
        </div>
    );
}