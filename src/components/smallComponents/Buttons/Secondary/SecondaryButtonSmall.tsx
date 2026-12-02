import './SecondaryButtonSmall.css'

interface SecondaryButtonSmallProps{
    title: string
}

export default function SecondaryButtonSmall({title}: SecondaryButtonSmallProps){
    return (
        <button className="secondary-button-small">
            {title}
        </button>
    );
}