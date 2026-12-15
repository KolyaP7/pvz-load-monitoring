import { operationLabels } from '../data/dashboard.ts';
import './OperationRow.css';
import { Link, useLocation } from 'react-router';
import ActiveStatus from './smallComponents/Badges_status/ActiveStatus.tsx'
import PendingStatus from './smallComponents/Badges_status/PendingStatus.tsx'
import CompletedStatus from './smallComponents/Badges_status/CompletedStatus.tsx'

interface OperationRowProps {
    id: number,
    address: string,
    operator: string,
    type: string,
    products: number[],
    description: string,
    time: string,
    link: string

}
export default function OperationRow({id, address, operator, type, products, description, time, link}: OperationRowProps){
    const { pathname } = useLocation();
    return (
        <div className="operation-row">
            <p className="operation-row__id">{id}</p>
            <p className="operation-row__address">{address}</p>
            <p className="operation-row__operator">{operator}</p>
            {type == 'active' ?
            <ActiveStatus></ActiveStatus> :
            type == 'pending' ? <PendingStatus></PendingStatus> :
            type in operationLabels ? <p>{operationLabels[type]}</p> : <CompletedStatus></CompletedStatus>
            }
            
            <p className="operation-row__products">{products.length ? products : '—'}</p>
            <p className="operation-row__description">{description}</p>
            <p className="operation-row__time">{time}</p>
            <div className="operation-row__open-button">
                <Link to={link} state={{ from: pathname }} title={`Открыть операцию №${id}`}
                    className="operation-row__open-link">Open</Link>
            </div>
        </div>
    );
}
