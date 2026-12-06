import React from "react";

interface ToggleButtonProps {
  selected: boolean;
  onChange: (selected: boolean) => void;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary";
}

export const ToggleButton: React.FC<ToggleButtonProps> = ({
  selected,
  onChange,
  children,
  className = "",
  variant = "primary",
}) => {
  const activeClass =
    variant === "primary"
      ? "bg-forest text-cream border-forest"
      : "bg-olive text-cream border-olive";

  const inactiveClass =
    "text-bark/50 hover:bg-ivory transition-all bg-transparent border-sand/15";

  return (
    <button
      type="button"
      onClick={() => onChange(!selected)}
      className={`px-4 py-2 text-xs font-medium border transition-all cursor-pointer ${
        selected ? activeClass : inactiveClass
      } ${className}`}
    >
      {children}
    </button>
  );
};
