import './TableScheduleRow.css'
import TableScheduleFieldMain from './TableScheduleFieldMain.tsx';
import TableScheduleField from './TableScheduleField.tsx';
import LoadField from '../Table/LoadField.tsx';


interface grafic{
    openTime?: string,
    closeTime?: string,
    isWeekend?: boolean
}
interface TableScheduleRowProps{
    pvzId: string,
    pvzGrafic?: (grafic | undefined)[],
    loadArray?: (number | null)[]

}

export default function TableScheduleRow({pvzId, pvzGrafic, loadArray}: TableScheduleRowProps){
    return (
        <div className="table-schedule-row">
            <TableScheduleFieldMain title={pvzId}></TableScheduleFieldMain>
            {pvzGrafic?.map((dayWeek, index: number) => (
                <TableScheduleField
                key={index}
                openTime={dayWeek?.openTime}
                closeTime={dayWeek?.closeTime}
                isWeekend={dayWeek?.isWeekend}>
                </TableScheduleField>
            ))}
            {loadArray?.map((load, index) => (
                <LoadField
                key={index}
                load={load}
                ></LoadField>
            ))}

            
        </div>
    );
}