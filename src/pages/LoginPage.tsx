import './LoginPage.css'
import DefaultInput from '../components/smallComponents/Inputs/DefaultInput/DefaultInput.tsx';
import SecondaryButtonMedium from '../components/smallComponents/Buttons/Secondary/SecondaryButtonMedium.tsx';

type LoginPageProps = {
    login: string;
    password: string;
    setLogin: (value: string) => void;
    setPassword: (value: string) => void;
    handleSubmit: () => void;
    error: string;
    isSubmitting: boolean;
};

export default function LoginPage({
    login,
    password,
    setLogin,
    setPassword,
    handleSubmit,
    error,
    isSubmitting
}: LoginPageProps) {
    return (
        <div className="login-page">
            <div className="login-page__logo">
                <svg width="38" height="30" viewBox="0 0 38 30">
                    <use href="/svg/logo.svg#pvz-logo"></use>
                </svg>
                <h3>PVZ analytics</h3>
            </div>
            <form className="login-page__login-form" onSubmit={(event) => {
                event.preventDefault();
                if (!isSubmitting) handleSubmit();
            }}>
                <h3>Вход в систему</h3>
                <DefaultInput
                type="text"
                title="Логин"
                placeholder='Введите логин'
                value={login}
                onChange={(e) => setLogin && setLogin(e.target.value)}
                >
                </DefaultInput>
                <DefaultInput
                type="password"
                title="Пароль"
                placeholder='Введите пароль'
                value={password}
                onChange={(e) => setPassword && setPassword(e.target.value)}
                >
                </DefaultInput>
                <SecondaryButtonMedium
                title='Войти'
                type="submit"
                disabled={isSubmitting}></SecondaryButtonMedium>
                {error && <p role="alert">{error}</p>}
            </form>
        </div>
    );
}