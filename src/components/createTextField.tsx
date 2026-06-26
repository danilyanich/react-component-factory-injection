import { useId } from "react";

export type TextField = ReturnType<typeof createTextField>;

export function createTextField({}: {}) {
  return function TextField({
    label,
    value,
    onChange,
    type = "text",
    placeholder,
    disabled = false,
  }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
    placeholder?: string;
    disabled?: boolean;
  }) {
    const inputId = useId();

    return (
      <label className="field" htmlFor={inputId}>
        <span className="field__label">{label}</span>
        <input
          className="field__input"
          id={inputId}
          type={type}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    );
  };
}
