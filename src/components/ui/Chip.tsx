import React from "react";
import { X } from "lucide-react";

interface ChipProps {
  label: string;
  icon?: React.ReactNode;
  selected?: boolean;
  onDelete?: () => void;
  onClick?: () => void;
  className?: string;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  icon,
  selected = false,
  onDelete,
  onClick,
  className = "",
}) => {
  const selectedStyle = "bg-forest text-cream border-forest font-medium";
  const unselectedStyle = "bg-white/60 text-bark/60 border-sand/20 hover:border-olive hover:text-olive";

  const isClickable = !!onClick;

  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-full border transition-all select-none ${
        selected ? selectedStyle : unselectedStyle
      } ${isClickable ? "cursor-pointer" : "cursor-default"} ${className}`}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{label}</span>
      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="hover:text-terracotta cursor-pointer ml-0.5 flex-shrink-0 flex items-center justify-center"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
};
