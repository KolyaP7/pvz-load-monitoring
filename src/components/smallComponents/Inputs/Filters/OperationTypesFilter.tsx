import './PvzFilterUnique.css'
import { type SetStateAction } from 'react';
import { operationLabels } from '../../../../data/dashboard.ts';

interface PvzFilterColorProps{
    operationsArray: string[],
    selectedOperations: string[],
    setSelectedOperations?: (value: SetStateAction<string[]>) => void,
    
}


export default function PvzFilterUnique({operationsArray, selectedOperations, setSelectedOperations}: PvzFilterColorProps){
    return (
        <div className="pvz-filter-unique">
            <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                >
                {/* Крыша и контур пункта выдачи */}
                <path d="m2.5 9 9.5-6 9.5 6" />
                <path d="M4.5 8v12.5h15V8" />

                {/* Посылка с упаковочной лентой */}
                <rect x="8" y="12" width="8" height="6" rx="1" />
                <path d="M12 12v2" />
            </svg>
            <details className="pvz-filter">
                <summary>
                Фильтр по операциям {selectedOperations.length >= 0 && ` (${selectedOperations.length})`}
                </summary>

                <fieldset className="pvz-filter__panel">
                    <p>Типы операций</p>

                    {operationsArray.map((id) => (
                        <label key={id} className="pvz-filter__option">
                        <input
                            className="pvz-filter__input"
                            type="checkbox"
                            value={id}
                            checked={selectedOperations.includes(id)}
                            onChange={(event) => {
                            const checked = event.target.checked;
                            setSelectedOperations?.((ids) =>
                                checked ? [...ids, id] : ids.filter((item: string) => item !== id)
                            );
                            }}
                        />
                        {operationLabels[id] ?? id}
                        </label>
                    ))}
                </fieldset>
            </details>
        </div>
    );
}
