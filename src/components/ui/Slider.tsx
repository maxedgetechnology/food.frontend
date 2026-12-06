import React from "react";

interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  valueFormatter?: (val: number) => string;
  onChange: (val: number) => void;
  accent?: "forest" | "olive" | "terracotta";
}

export const Slider: React.FC<SliderProps> = ({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  valueFormatter = (val) => String(val),
  onChange,
  disabled = false,
  accent = "forest",
  className = "",
  ...props
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(Number(e.target.value));
  };

  const accentClasses = {
    forest: "accent-forest",
    olive: "accent-olive",
    terracotta: "accent-terracotta",
  };

  return (
    <div className={`w-full ${disabled ? "opacity-40" : ""} ${className}`}>
      {(label || typeof valueFormatter === "function") && (
        <div className="flex justify-between mb-2 select-none">
          {label && <span className="text-xs text-bark/60">{label}</span>}
          <span className="text-xs font-medium text-forest">
            {valueFormatter(value)}
          </span>
        </div>
      )}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={handleChange}
        className={`w-full h-1 bg-sand/20 rounded-lg appearance-none cursor-pointer ${accentClasses[accent]}`}
        {...props}
      />
    </div>
  );
};
