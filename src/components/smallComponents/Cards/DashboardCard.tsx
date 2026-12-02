import './DashboardCard.css'

interface DashboardCardProps{
    title: string,
    mainInformation: string,
    name: DashboardIconName
}
type DashboardIconName = 'operations' | 'weeklyLoad' | 'overload';

export default function DashboardCard({title, mainInformation, name}: DashboardCardProps){
        const shapes = {
        operations: (
        <>
            <rect x="3.5" y="3" width="17" height="18" rx="3" />
            <path d="m6.5 8.5 1.3 1.3 2.3-2.6M13 8.5h4" />
            <path d="m6.5 15.5 1.3 1.3 2.3-2.6M13 15.5h4" />
        </>
        ),
        weeklyLoad: (
        <>
            <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
            <path d="M7.5 3v3M16.5 3v3M3 9.5h18" />
            <path d="M8 17.5v-2M12 17.5v-4M16 17.5v-6" />
        </>
        ),
        overload: (
        <>
            <path d="M10.3 4.8a2 2 0 0 1 3.4 0l7 12.2a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3z" />
            <path d="M12 9v4.5" />
            <circle cx="12" cy="16.5" r="1" fill="currentColor" stroke="none" />
        </>
        ),
    };
    return (
        <div className="dashboard-card">
            <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                >
                {shapes[name]}
            </svg>
            <div className="dashboard-card__content">
                <p className="dashboard-card__title">{title}</p>
                <h2 className="dashboard-card__main-information">{mainInformation}</h2>
            </div>
        </div>
    );
}