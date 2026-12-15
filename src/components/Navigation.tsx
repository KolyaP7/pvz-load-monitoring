import { useContext } from 'react';
import { SessionContext } from '../data/SessionContext.ts';
import './Navigation.css';
import SearchField from './smallComponents/Inputs/SearchInput/SearchInput.tsx';
import MainSideBarLink from './smallComponents/SideBarItems/main/MainSideBarLink.tsx';
import MediumAvatar from './smallComponents/Avatars/MediumAvatar.tsx'
interface Link{
    title: string,
    url: string
}
interface NavigationProps {
    links: Link[],
    user_name?: string,
    user_lastname?: string,
    user_email?: string
}
export default function Navigation({links, user_name = "user", user_lastname = "user", user_email = "",}: NavigationProps){
    const session = useContext(SessionContext);
    const user = session?.data.user;
    const onLogout = session?.logout;
    return (
        <div className="navigation">
            <div className="navigation-container navigation-container__logo">
                <div className="navigation__logo-container">
                    <svg width="38" height="30" viewBox="0 0 38 30">
                        <use href="/svg/logo.svg#pvz-logo"></use>
                    </svg>
                    <h3>PVZ analytics</h3>
                </div>
            </div>
            <div className="navigation-container navigation-container__search">
                <SearchField></SearchField>
            </div>
            <div className="navigation-container navigation-container__navigation">
                <div className="navigation-container__navigation-group navigation-container__navigation-main">
                    <p className="navigation-container__navigation-text">ОСНОВНОЕ</p>

                    <MainSideBarLink
                    title="Дашборд"
                    iconLink='/svg/navigation.svg#dashboard'
                    pageLink={links[0]['url']}></MainSideBarLink>
                    <MainSideBarLink
                    title="Операции"
                    iconLink='/svg/navigation.svg#operations'
                    pageLink={links[1]['url']}></MainSideBarLink>
                    <MainSideBarLink
                    title="Аналитика"
                    iconLink='/svg/navigation.svg#analytics'
                    pageLink={links[2]['url']}></MainSideBarLink>
                    <MainSideBarLink
                    title="ПВЗ региона"
                    iconLink='/svg/navigation.svg#pvz'
                    pageLink={links[6]['url']}></MainSideBarLink>
                    
                </div>
                <div className="navigation-container__navigation-group navigation-container__navigation-secondary">
                    <p className="navigation-container__navigation-text">ПРЕДПОЧТЕНИЯ</p>
                    <MainSideBarLink
                    title="Настройки"
                    iconLink='/svg/navigation.svg#settings'
                    pageLink={links[3]['url']}></MainSideBarLink>
                    <MainSideBarLink
                    title="Профиль"
                    iconLink='/svg/navigation.svg#profile'
                    pageLink={links[4]['url']}></MainSideBarLink>
                    <MainSideBarLink
                    title="Уведомления"
                    iconLink='/svg/navigation.svg#notifications'
                    pageLink={links[5]['url']}></MainSideBarLink>
                    {onLogout && <button className="main-side-bar-link" type="button" onClick={onLogout} style={{ border: 0, background: "transparent", cursor: "pointer", width: "100%" }}>
                        <span className="main-side-bar-link__icon-container">
                            <svg viewBox="0 0 16 16" width="16" height="16">
                                <use href="/svg/navigation.svg#signout" />
                            </svg>
                        </span>
                        <span className="main-side-bar-link__title">Выйти</span>
                    </button>}
                </div>
            </div>
            <div className="navigation-container navigation-container__user">
                <div className="navigation__user-information-container">
                    <MediumAvatar
                    user_name={user?.name ?? user_name}
                    user_lastname={user?.lastName ?? user_lastname}></MediumAvatar>
                    <div className="navigation__user-information">
                        <p className="navigation__user-initial">{(user?.name ?? user_name) + " " + (user?.lastName ?? user_lastname)}</p>
                        <p className="navigation__user-email">{user?.email ?? user_email}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
