import './PrimaryButtonMedium.css'

interface PrimaryButtonSmallProps{
    title: string;
    onClick?: () => void;
    disabled?: boolean;
}

export default function PrimaryButtonMedium({title, onClick, disabled}: PrimaryButtonSmallProps){
    return (
        <button type="button" onClick={onClick} disabled={disabled} className="primary-button-medium">
            {title}
        </button>
    );
}