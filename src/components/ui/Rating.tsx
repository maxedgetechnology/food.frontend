import React from "react";
import { Star } from "lucide-react";

interface RatingProps {
  value: number;
  max?: number;
  readOnly?: boolean;
  onChange?: (val: number) => void;
  className?: string;
  size?: number;
}

export const Rating: React.FC<RatingProps> = ({
  value,
  max = 5,
  readOnly = false,
  onChange,
  className = "",
  size = 18,
}) => {
  const [hoverValue, setHoverValue] = React.useState<number | null>(null);

  const handleStarClick = (idx: number) => {
    if (readOnly || !onChange) return;
    onChange(idx + 1);
  };

  const handleStarHover = (idx: number) => {
    if (readOnly) return;
    setHoverValue(idx + 1);
  };

  const handleStarLeave = () => {
    if (readOnly) return;
    setHoverValue(null);
  };

  const stars = Array.from({ length: max }, (_, idx) => {
    const isFilled = hoverValue !== null ? idx < hoverValue : idx < value;

    return (
      <button
        key={idx}
        type="button"
        disabled={readOnly}
        onClick={() => handleStarClick(idx)}
        onMouseEnter={() => handleStarHover(idx)}
        onMouseLeave={handleStarLeave}
        className={`${
          readOnly ? "cursor-default" : "cursor-pointer hover:scale-110 transition-transform"
        } outline-none focus:ring-0`}
      >
        <Star
          size={size}
          className={`${
            isFilled
              ? "text-terracotta fill-terracotta"
              : "text-sand/40 hover:text-terracotta/40"
          } transition-colors`}
        />
      </button>
    );
  });

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {stars}
    </div>
  );
};
