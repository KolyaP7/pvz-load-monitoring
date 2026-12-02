import './RegionFilterUnique.css'

interface RegionFilterUniqueProps{
    regionsArray: string[];
    selectedRegion?: string;
    setSelectedRegion?: (region: string) => void;
}

export default function RegionFilterUnique({regionsArray, selectedRegion, setSelectedRegion}: RegionFilterUniqueProps){
    return (
        <div className="region-filter-unique">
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
                <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z" />
                <path d="M9 3v15M15 6v15" />
            </svg>
            <select value={selectedRegion ?? ""} onChange={event => setSelectedRegion?.(event.target.value)} className="region-filter-unique__select">
                <option value="">Все регионы</option>
                {regionsArray.map((region, index) => (
                    <option
                    key={index}>
                    {region}
                    </option>
                ))}
            </select>
        </div>
    );
}