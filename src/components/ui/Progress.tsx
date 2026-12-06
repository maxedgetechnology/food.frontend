import React from "react";

interface ProgressProps {
  variant?: "linear" | "circular" | "indeterminate";
  value?: number; // 0 to 100
  color?: "olive" | "forest" | "terracotta" | "sand";
  size?: number; // for circular
  strokeWidth?: number; // for circular
  className?: string;
  label?: string;
}

export const Progress: React.FC<ProgressProps> = ({
  variant = "linear",
  value = 0,
  color = "olive",
  size = 64,
  strokeWidth = 4,
  className = "",
  label,
}) => {
  const normalizedValue = Math.min(Math.max(value, 0), 100);

  const colors = {
    olive: "bg-olive stroke-olive text-olive",
    forest: "bg-forest stroke-forest text-forest",
    terracotta: "bg-terracotta stroke-terracotta text-terracotta",
    sand: "bg-sand stroke-sand text-sand",
  };

  const colorClass = colors[color];

  // Circular calculations
  const radius = 24;
  const circumference = 2 * Math.PI * radius; // ~150.8
  const strokeDashoffset = circumference - (normalizedValue / 100) * circumference;

  if (variant === "circular") {
    return (
      <div className={`text-center flex flex-col items-center gap-1 ${className}`}>
        <div className="relative" style={{ width: size, height: size }}>
          <svg className="w-full h-full -rotate-90" viewBox="0 0 60 60">
            {/* Track */}
            <circle
              cx="30"
              cy="30"
              r={radius}
              fill="none"
              stroke="#C4A882"
              strokeWidth={strokeWidth}
              opacity="0.15"
            />
            {/* Active Circle */}
            <circle
              cx="30"
              cy="30"
              r={radius}
              fill="none"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`transition-[stroke-dashoffset] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${colorClass.split(" ")[1]}`}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-serif text-sm font-semibold text-forest">
            {normalizedValue}%
          </span>
        </div>
        {label && <p className="text-[9px] text-bark/40 mt-1 uppercase tracking-wider">{label}</p>}
      </div>
    );
  }

  if (variant === "indeterminate") {
    return (
      <div className={`w-full ${className}`}>
        <div className="w-full bg-sand/10 rounded-full h-1.5 overflow-hidden">
          <div
            className={`h-full rounded-full ${colorClass.split(" ")[0]} animate-indeterminate`}
            style={{ width: "30%" }}
          />
        </div>
        <style>{`
          @keyframes indeterminate {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(350%); }
          }
          .animate-indeterminate {
            animation: indeterminate 1.5s ease-in-out infinite;
          }
        `}</style>
      </div>
    );
  }

  // Linear progress
  return (
    <div className={`w-full ${className}`}>
      {(label || value !== undefined) && (
        <div className="flex justify-between mb-1 select-none">
          {label && <span className="text-xs text-bark/60">{label}</span>}
          <span className="text-xs font-medium text-forest">{normalizedValue}%</span>
        </div>
      )}
      <div className="w-full bg-sand/10 rounded-full h-2 overflow-hidden">
        <div
          className={`rounded-full h-2 transition-all duration-500 ease-out ${colorClass.split(" ")[0]}`}
          style={{ width: `${normalizedValue}%` }}
        />
      </div>
    </div>
  );
};
