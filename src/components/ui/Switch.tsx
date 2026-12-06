import React from "react";

interface SwitchProps {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  disabled = false,
  className = "",
}) => {
  const handleToggle = () => {
    if (disabled || !onChange) return;
    onChange(!checked);
  };

  const bgStyle = disabled
    ? "bg-sand/15"
    : checked
    ? "bg-olive"
    : "bg-sand/30";

  const thumbBg = disabled ? "bg-ivory-dark" : "bg-white";

  return (
    <label
      className={`flex items-center gap-3 select-none ${
        disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer"
      } ${className}`}
      onClick={handleToggle}
    >
      <div
        className={`w-10 h-6 rounded-full flex items-center px-0.5 transition-colors duration-250 ${bgStyle}`}
      >
        <div
          className={`w-5 h-5 rounded-full shadow-sm transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${thumbBg}`}
          style={{
            transform: checked ? "translateX(16px)" : "translateX(0)",
          }}
        />
      </div>
      {label && (
        <span
          className={`text-sm ${
            checked && !disabled ? "text-forest font-medium" : "text-bark/60"
          }`}
        >
          {label}
        </span>
      )}
    </label>
  );
};
