import './DefaultInput.css';
import type { ChangeEventHandler } from 'react';

interface DefaultInputProps {
  type: string;
  title: string;
  placeholder: string;
  value?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
}

export default function DefaultInput({
  type,
  title,
  placeholder,
  value,
  onChange,
}: DefaultInputProps) {
  return (
    <div className="default-input">
      <label className="default-input__label">
        {title}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="default-input__input"
        />
      </label>
    </div>
  );
}