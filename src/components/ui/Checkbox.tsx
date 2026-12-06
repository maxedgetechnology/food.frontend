import React from "react";
import { Check } from "lucide-react";

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label?: string;
  error?: string;
  onChange?: (checked: boolean) => void;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, onChange, className = "", checked, disabled, ...props }, ref) => {
    const [isChecked, setIsChecked] = React.useState(checked || false);

    React.useEffect(() => {
      if (checked !== undefined) {
        setIsChecked(checked);
      }
    }, [checked]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (disabled) return;
      const newChecked = e.target.checked;
      setIsChecked(newChecked);
      if (onChange) {
        onChange(newChecked);
      }
    };

    const borderStyle = error
      ? "border-terracotta/40"
      : isChecked
      ? "border-forest bg-forest"
      : "border-sand/30 bg-white";

    return (
      <div className={`flex flex-col gap-1 ${disabled ? "opacity-40 cursor-not-allowed" : ""} ${className}`}>
        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input
            ref={ref}
            type="checkbox"
            checked={isChecked}
            disabled={disabled}
            className="sr-only"
            onChange={handleChange}
            {...props}
          />
          <div
            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${borderStyle}`}
          >
            <Check
              className={`w-3 h-3 text-cream transition-opacity ${
                isChecked ? "opacity-100" : "opacity-0"
              }`}
            />
          </div>
          {label && (
            <span className={`text-sm ${isChecked ? "text-forest font-medium" : "text-bark/70"}`}>
              {label}
            </span>
          )}
        </label>
        {error && <p className="text-[11px] text-terracotta ml-7">{error}</p>}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";
