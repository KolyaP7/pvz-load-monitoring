import './LoadField.css'
import { isCalendarOverload } from '../../../../data/dashboard.ts';

interface LoadFieldProps{
    load: number | null,
    small?: boolean,
    
}

export default function LoadField({load, small = false}: LoadFieldProps){
    const overloaded = isCalendarOverload(load);
    return (
        <div className={`load-field ${small ? "load-field--small" : ''}
        ${load !== null && load <= 85 ? 'load-field--blue' : ''}
        ${load !== null && load > 85 && !overloaded ? 'load-field--purple' : ''}
        ${overloaded ? 'load-field--red' : ''}`} >
            {load === null ? "—" : `${load}%`}
        </div>
    );
}