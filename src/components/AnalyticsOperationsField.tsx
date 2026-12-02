import './AnalyticsOperationsField.css'

interface AnalyticsOperationsFieldProps{
    percentage: number[]
}

export default function AnalyticsOperationsField({percentage}: AnalyticsOperationsFieldProps){
    return (
        <div className="analytics-operations-field">
            <h3 className="analytics-operations-field__title">Операции в часы перегрузки</h3>
            <div className="analytics-operations-field__row">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
                    <rect width="48" height="48" rx="10" fill="#252532"/>
                    <g fill="none" stroke="#c9c3ed" stroke-width="2.2"
                        stroke-linecap="round" stroke-linejoin="round">
                        <path d="m24 12 12 5.5v14L24 37l-12-5.5v-14Z"/>
                        <path d="m12 17.5 12 5.5 12-5.5M24 23v4"/>
                    </g>
                </svg>
                <div className="analytics-operations-field__row-content">
                    <p className="analytics-operations-field__row-content-title">Выдача</p>
                    <div className="analytics-operations-field__row-content-progress-bar">
                        <div className="analytics-operations-field__row-content-progress-bar-primary-color"
                        style={{width: `${percentage[0]}%`}}></div>
                    </div>
                    {percentage[0]}%
                </div>
            </div>
            <div className="analytics-operations-field__row">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
                    <rect width="48" height="48" rx="10" fill="#252532"/>
                    <g fill="none" stroke="#c9c3ed" stroke-width="2.2"
                        stroke-linecap="round" stroke-linejoin="round">
                        <path d="M24 13v16m-5.5-5.5L24 29l5.5-5.5"/>
                        <path d="M12.5 28v4a2.5 2.5 0 0 0 2.5 2.5h18a2.5 2.5 0 0 0 2.5-2.5v-4"/>
                    </g>
                </svg>
                <div className="analytics-operations-field__row-content">
                    <p className="analytics-operations-field__row-content-title">Приемка</p>
                    <div className="analytics-operations-field__row-content-progress-bar">
                        <div className="analytics-operations-field__row-content-progress-bar-primary-color"
                        style={{width: `${percentage[1]}%`}}></div>
                    </div>
                    {percentage[1]}%
                </div>
            </div>
            <div className="analytics-operations-field__row">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
                    <rect width="48" height="48" rx="10" fill="#252532"/>
                    <g fill="none" stroke="#c9c3ed" stroke-width="2.2"
                        stroke-linecap="round" stroke-linejoin="round">
                        <path d="m19 13.5-5.5 5.5 5.5 5.5"/>
                        <path d="M14 19h14a7 7 0 0 1 0 14h-3"/>
                    </g>
                </svg>
                <div className="analytics-operations-field__row-content">
                    <p className="analytics-operations-field__row-content-title">Возврат</p>
                    <div className="analytics-operations-field__row-content-progress-bar">
                        <div className="analytics-operations-field__row-content-progress-bar-primary-color"
                        style={{width: `${percentage[2]}%`}}></div>
                    </div>
                    {percentage[2]}%
                </div>
            </div>

        </div>
    );
}