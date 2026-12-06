import React from "react";

interface DividerProps {
  variant?: "standard" | "gradient" | "text" | "accented" | "bold";
  children?: React.ReactNode; // text content
  className?: string;
}

export const Divider: React.FC<DividerProps> = ({
  variant = "standard",
  children,
  className = "",
}) => {
  if (variant === "gradient") {
    return (
      <div
        className={`h-px bg-gradient-to-r from-transparent via-sand/30 to-transparent ${className}`}
      />
    );
  }

  if (variant === "text" && children) {
    return (
      <div
        className={`flex items-center gap-3 text-sand text-xs tracking-[.2em] uppercase font-serif italic ${className}`}
      >
        <div className="flex-1 h-px bg-sand/30" />
        {children}
        <div className="flex-1 h-px bg-sand/30" />
      </div>
    );
  }

  if (variant === "accented") {
    return (
      <div className={`flex items-center gap-4 ${className}`}>
        <div className="flex-1 h-px bg-sand/20" />
        <span className="w-8 h-px bg-sand/40" />
        <div className="flex-1 h-px bg-sand/20" />
      </div>
    );
  }

  if (variant === "bold") {
    return <div className={`h-0.5 bg-sand/15 rounded-full ${className}`} />;
  }

  return <div className={`h-px bg-sand/20 ${className}`} />;
};
