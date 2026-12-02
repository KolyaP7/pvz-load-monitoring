import './GhostButtonSmall.css'

interface GhostButtonSmallProps{
    title: string
}

export default function GhostButtonSmall({title}: GhostButtonSmallProps){
    return (
        <button className="ghost-button-small">
            {title}
        </button>
    );
}