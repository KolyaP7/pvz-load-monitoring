import { type DashboardData } from '../data/dashboard.ts';
import  { links } from '../constants/HeaderLinksLogin.tsx';
import MediumAvatar from '../components/smallComponents/Avatars/MediumAvatar.tsx';
import PrimaryButtonMedium from '../components/smallComponents/Buttons/Primary/PrimaryButtonMedium.tsx';

import Header from '../components/Navigation.tsx';
import './ProfilePage.css';
export default function ProfilePage({ data }: { data: DashboardData }) {
    const { user: account } = data;
    const user = `${account.name} ${account.lastName}`;
    const email = account.email;
    const phone = "—";
    const region = data.regions.find(region => region.id === account.regionId)?.name ?? "—";
    return (
        <div className="page profile-page">
            <Header
            links={links}></Header>
            <section className="page__content profile__content">
                <h1 className="profile__title">Профиль</h1>
                <div className="profile__header-grid">
                    <div className="profile__information profile__information-avatar-field">
                        <MediumAvatar user_name={account.name} user_lastname={account.lastName} />
                        <div className="profile__information-avatar-user-information">
                            <h4 className="profile__information-avatar-user-information-name">{user}</h4>
                            <div className="profile__information-avatar-user-information-role">
                                <p className="profile__information-avatar-user-information-role">Роль: </p>
                                <PrimaryButtonMedium title={account.role}></PrimaryButtonMedium>
                            </div>
                            <p className="profile__information-avatar-user-information-email">Почта: <span className="primary-color">{email}</span></p>
                            <p className="profile__information-avatar-user-information-phone">Контактный телефон: <span className="primary-color">{phone}</span></p>
                        </div>
                    </div>
                    <div className="profile__information profile__information-profile-field">
                        <h3 className="profile__information-profile-field-title">Данные профиля</h3>
                        <div className="profile__information-profile-login">
                            <svg fill='none' stroke='white'
                            width="64"
                            height="64"
                            viewBox="0 0 32 32">
                                <use href="/svg/navigation.svg#profile"></use>
                            </svg>
                            <div className="profile__information-profile-login-text">
                                <p>Логин</p>
                                <h3>{account.login}</h3>
                            </div>
                        </div>
                        <div className="profile__information-profile-region">
                            <svg fill='none' stroke='white'
                            width="64"
                            height="64"
                            viewBox="0 0 32 32">
                                <use href="/svg/navigation.svg#pvz"></use>
                            </svg>
                            <div className="profile__information-profile-region-text">
                                <p>Регион</p>
                                <h3>{region}</h3>
                            </div>
                        </div>
                    </div>
                    <div className="profile__information profile__information-actions-field">
                        <h3>Доступные действия</h3>
                        <div className="profile__information-actions-row">
                            <svg>
                                <use></use>
                            </svg>
                            <p>Просмотр ПВЗ региона</p>
                        </div>
                        <div className="profile__information-actions-row">
                            <svg>
                                <use></use>
                            </svg>
                            <p>Просмотр операций</p>
                        </div>
                        <div className="profile__information-actions-row">
                            <svg>
                                <use></use>
                            </svg>
                            <p>Сравнение загрузки ПВЗ</p>
                        </div>
                    </div>
                </div>
            </section>
        
        </div>
    );
}