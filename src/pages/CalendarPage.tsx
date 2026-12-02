import Header from '../components/Navigation.tsx';
import  { links } from '../constants/HeaderLinksLogin.tsx';
export default function CalendarPage(){
    return (
        <div className="page calendar-page">
            <Header
            links={links}></Header>
            <section className="page__content calendar__content">
                <h1 className="calendar__title">Calendar</h1>
            </section>
        </div>
    );
}