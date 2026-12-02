import "./SearchInput.css";
import { useState } from 'react';

export default function SearchInput({ value, onChange }: { value?: string; onChange?: (text: string) => void } = {}){
    const [ isFocused, setIsFocused ] = useState(false);
    const HandleFocus = () => {
        setIsFocused(true);
    }
    const HandleBlur = () => {
        setIsFocused(false);
    }
    return (
        <div className={`search-input-field ${isFocused ? 'search-input--focused' : ''}`}>
            <div className={`search-input__icon-container`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 16 16"><path stroke="#71717B" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.333" d="M12.667 7.333A5.333 5.333 0 1 1 2 7.333a5.333 5.333 0 0 1 10.667 0M14 14l-2.867-2.867"/></svg>
            </div>
            <input value={value} onChange={event => onChange?.(event.target.value)} onFocus={HandleFocus} onBlur={HandleBlur} className={`search-input`} type='text' placeholder="Поиск..."></input>
            <div className="search-input__key-container">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 12 12"><path stroke="#71717b" stroke-linecap="round" stroke-linejoin="round" d="M7.5 3v6A1.5 1.5 0 1 0 9 7.5H3A1.5 1.5 0 1 0 4.5 9V3A1.5 1.5 0 1 0 3 4.5h6A1.5 1.5 0 1 0 7.5 3"/></svg>
                K
            </div>
        </div>
    );
}