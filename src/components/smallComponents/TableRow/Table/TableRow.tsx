import './TableRow.css'

interface TableRowProps{
    isHeader?: boolean,
    pvzId: string,
    address: string,
    capacityPerHour: string,
    loadHoursPick: number | string,
    overloadHours: number | string,
    loadHoursPickGoal?: number,
    overloadHoursGoal?: number
}

export default function TableRow({isHeader = false, pvzId, address, capacityPerHour, loadHoursPick, overloadHours, loadHoursPickGoal = 100, overloadHoursGoal = 100}: TableRowProps){

    return (
        <div className="table-row">
            <p className="table-row__text table-row__pvz-id">{pvzId}</p>
            <p className="table-row__text table-row__address">{address}</p>
            <p className="table-row__text table-row__capacity-per-hour">{capacityPerHour}</p>
            <p className={`table-row__text table-row__load-hours-pick ${Number(loadHoursPick) > loadHoursPickGoal ? "table-row__text--pick" : ""}`}>{loadHoursPick}{isHeader == false ? "%" : ""} {isHeader == true ? (<><br></br> <span className="secondary-text">Цель {`<`} {loadHoursPickGoal}%</span></>) : ""}</p>
            <p className={`table-row__text table-row__overload-hours-percentage ${Number(overloadHours) > overloadHoursGoal ? "table-row__text--pick" : ""}`}>{overloadHours}{isHeader == false ? "%" : ""}{isHeader == true ? (<><br></br> <span className="secondary-text">Доля · цель {`<`} {overloadHoursGoal}%</span></>) : ""}</p>


        </div>
    );
}