import './GhostButtonMedium.css'

interface GhostButtonMediumProps{
    title: string,
    disabled?: boolean,
    isActive: boolean
}

export default function GhostButtonMedium({title, disabled, isActive}: GhostButtonMediumProps){
    return (
        <button disabled={disabled} className={`ghost-button-medium ${isActive ? 'ghost-button-medium--active' : ''}`}>
            {title}
        </button>
    );
}