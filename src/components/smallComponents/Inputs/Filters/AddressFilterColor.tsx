import './AddressFilterColor.css'

import { type SetStateAction } from 'react';

interface AddressFilterColorProps{
    addressesArray: string[],
    selectedAddresses: string[],
    setSelectedAddresses?: (value: SetStateAction<string[]>) => void,
    
}


export default function AddressFilterColor({addressesArray, selectedAddresses,  setSelectedAddresses}: AddressFilterColorProps){
    return (
        <div className="pvz-filter-color">
            <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="#a1a1aa" 
                stroke="#a1a1aa"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                >
                {/* Метка ПВЗ */}
                <path d="M14 8.5C14 13 8 20 8 20S2 13 2 8.5a6 6 0 0 1 12 0Z" />
                <circle cx="8" cy="8.5" r="2" />

                {/* Ползунки фильтра */}
                <path d="M16 12h6m-6 6h6" />
                <path d="M20 10v4m-2 2v4" />
            </svg>
            <details className="pvz-filter">
                <summary>
                Фильтр по адресу ПВЗ{selectedAddresses.length >= 0 && ` (${selectedAddresses.length})`}
                </summary>

                <fieldset className="pvz-filter__panel">
                    <p>Пункты выдачи (Адреса)</p>

                    {addressesArray.map((id) => (
                        <label key={id} className="pvz-filter__option">
                        <input
                            className="pvz-filter__input"
                            type="checkbox"
                            value={id}
                            checked={selectedAddresses.includes(id)}
                            onChange={(event) => {
                            const checked = event.target.checked;
                            setSelectedAddresses?.((ids) =>
                                checked ? [...ids, id] : ids.filter((item: string) => item !== id)
                            );
                            }}
                        />
                        {id}
                        </label>
                    ))}
                </fieldset>
            </details>
        </div>
    );
}