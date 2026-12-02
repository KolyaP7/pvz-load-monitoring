import './MediumAvatar.css'

interface MediumAvatarProps{
    imageLink?: string,
    user_name?: string,
    user_lastname?: string
}

export default function MediumAvatar({imageLink, user_name, user_lastname}: MediumAvatarProps){
    return (
        <div className="medium-avatar">
            {imageLink ? <img className="small-avatar__image" src={imageLink}></img> :
            user_name ?
            user_lastname ?
            <p className="small-avatar__text">{user_name.charAt(0) + user_lastname.charAt(0)}</p> : user_name?.at(0) : 'A'}
            
        </div>
    );
}