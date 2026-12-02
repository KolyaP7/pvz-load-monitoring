import './PvzFilterUnique.css'

interface PvzFilterUniqueProps{
    pvzArray: string[],
    selectedPvz: string,
    setSelectedPvz: (value: string) => void
}

export default function PvzFilterUnique({pvzArray, selectedPvz, setSelectedPvz}: PvzFilterUniqueProps){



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
            <select className="pvz-filter-unique__select"
                value={selectedPvz}
                onChange={((e) => setSelectedPvz(e.target.value))}>
                <option value="" disabled> Выберите ПВЗ (ID)</option>
                {pvzArray.map((pvzId, index) => (
                    <option
                    
                    key={index} value={pvzId}>
                    ПВЗ {pvzId}
                    </option>
                ))}
            </select>
        </div>
    );
}