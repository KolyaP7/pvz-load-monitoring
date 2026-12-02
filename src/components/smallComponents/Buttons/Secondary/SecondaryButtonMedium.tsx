import './SecondaryButtonMedium.css'

interface SecondaryButtonMediumProps{
    title: string,
    type?: "button" | "reset" | "submit",
    handleSubmit?: () => void,
    disabled?: boolean
}


export default function SecondaryButtonMedium({title, type='button', handleSubmit, disabled}: SecondaryButtonMediumProps){
    return (
        <button className="secondary-button-medium" type={type} onClick={handleSubmit} disabled={disabled}>
            {title}
        </button>
    );
}