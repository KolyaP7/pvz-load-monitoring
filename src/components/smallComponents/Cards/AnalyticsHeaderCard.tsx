import './AnalyticsHeaderCard.css'
import TimeInterval from '../Inputs/Filters/TimeInterval.tsx';

interface AnalyticsHeaderCardProps{
    title: string,
    percent: number,
    goal: string,
    svgLink: string,
    id?: number
}

export default function AnalyticsHeaderCard({title, percent, goal, svgLink, id}: AnalyticsHeaderCardProps){
    const timeArray = ['12:00-14:00', '15:00-17:00', '19:00-21:00', '22:00-23:00']
    return (
        <div className="analytics-header-card">
            <div className="analytics-header-card__svg-icon">
                <svg     
                    width="48"
                    height="48"
                    viewBox="0 0 24 24"
                    fill="rgba(172, 119, 159, 0.26)"
                    stroke="rgb(241, 204, 255)"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <use href={svgLink}></use>
                </svg>
            </div>
            <div className="analytics-header-card__main-information">
                <p>{title}</p>
                <h3>{percent}%</h3>
            </div>
            <div className="analytics-header-card__addition-information">
                <p>Цель {goal}</p>
                {id == 0 ? (
                    <>
                    <p>Часы пик</p>
                    <TimeInterval
                    timeArray={timeArray}></TimeInterval>
                    </>
                ) : ""}

            </div>
        </div>
    );
}