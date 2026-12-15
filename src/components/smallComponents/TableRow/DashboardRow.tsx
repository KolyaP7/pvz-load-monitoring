import './DashboardRow.css'
import { Link } from 'react-router';
import { pointJournalPath } from '../../../data/dashboard.ts';
import '../Buttons/Primary/PrimaryButtonSmall.css';

interface DashboardRowProps{
    pvzId: string,
    period: string,
    search: string,
    amountOperations?: number,
    capacity?: number,
    operationIn?: number,
    operationOut?: number,
    operationReturn?: number,

}

export default function DashboardRow({pvzId, period, search, amountOperations, capacity, operationIn, operationOut, operationReturn}: DashboardRowProps){
    return (
        <div className='dashboard-row'>
            <p className="dashboard-row__pvz-id-time">
                ПВЗ {pvzId} • {period}
            </p>

            <p><span className="dashboard-row__bold-text">{amountOperations}<br></br></span> операций</p>
            <p> <span className="dashboard-row__bold-text">{capacity}<br></br></span> мощность</p>
            <div className="dashboard-row__operations-per-type">
                <p>Приемка <br></br><span className="dashboard-row__bold-text">{operationIn}</span></p>
                <p>Выдача <br></br><span className="dashboard-row__bold-text">{operationOut}</span></p>
                <p>Возврат <br></br><span className="dashboard-row__bold-text">{operationReturn}</span></p>
            </div>
            <Link className="primary-button-small dashboard-row__journal"
                to={{ pathname: pointJournalPath(pvzId), search }}
                aria-label={`Показать операции ПВЗ ${pvzId}`}>
                Показать операции
            </Link>
        </div>
    );
}
