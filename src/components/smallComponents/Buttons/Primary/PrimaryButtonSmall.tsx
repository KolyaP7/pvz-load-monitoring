import './PrimaryButtonSmall.css'

interface PrimaryButtonSmallProps{
    title: string
}

export default function PrimaryButtonSmall({title}: PrimaryButtonSmallProps){
    return (
        <button className="primary-button-small">
            {title}
        </button>
    );
}