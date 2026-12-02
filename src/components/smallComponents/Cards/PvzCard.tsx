import './PvzCard.css'

interface PvzCardProps{
    title: string,
    description: string,
    address: string,
    monthRevenue: string,
    monthLoad: string
}

export default function PvzCard({title, description, address, monthRevenue, monthLoad}: PvzCardProps){
    return (
        <div className="pvz-card">
            <div className="pvz-card__text-container">
                <h3 className="pvz-card__title">{title}</h3>
                <p className="pvz-card__description">{description}</p>
                <p className="pvz-card__address">{address}</p>
            </div>
            <div className="pvz-card__computed-information">
                <div className="pvz-card__computed-information-container pvz-card__computed-information-month-revenue-container">
                    <p className="pvz-card__computed-information-month-revenue">Выручка (месяц): {monthRevenue}</p>
                </div>
                <div className="pvz-card__computed-information-container pvz-card__computed-information-month-load-container">
                    <p className="pvz-card__computed-information-month-load">Нагрузка (месяц): {monthLoad}</p>
                </div>
            </div>
        </div>
    );
}