import './MainSideBarLink.css'
import { NavLink } from 'react-router';

interface MainSideBarLinkProps{
    title: string,
    pageLink?: string,
    iconLink?: string;
}

export default function MainSideBarLink({title, pageLink = "///-", iconLink}: MainSideBarLinkProps){
    return (
        <NavLink 
        className={({isActive}) => isActive ? "main-side-bar-link main-side-bar-link--active" : "main-side-bar-link"}
        to={pageLink}>
            <div className="main-side-bar-link__icon-container">
                <svg viewBox="0 0 16 16" width="16"
                    height="16">
                    <use href={iconLink}></use>
                </svg>
            </div>
            <p className="main-side-bar-link__title">{title}</p>
        </NavLink>
    );
}