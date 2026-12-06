import React from "react";

interface BadgeProps {
  children?: React.ReactNode;
  content?: React.ReactNode;
  variant?: "olive" | "forest" | "sand" | "terracotta" | "bark" | "filled-olive" | "filled-forest" | "filled-terracotta";
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  content,
  variant = "sand",
  className = "",
}) => {
  const styles = {
    olive: "bg-olive/10 text-olive",
    forest: "bg-forest/10 text-forest",
    sand: "bg-sand/15 text-bark",
    terracotta: "bg-terracotta/10 text-terracotta",
    bark: "bg-bark/8 text-bark/50",
    "filled-olive": "bg-olive text-cream",
    "filled-forest": "bg-forest text-cream",
    "filled-terracotta": "bg-terracotta text-cream",
  };

  const badgeElement = (
    <span
      className={`inline-flex items-center justify-center text-[10px] uppercase tracking-[.1em] font-medium px-2.5 py-1 rounded-full ${
        styles[variant]
      } ${children ? "absolute -top-1.5 -right-3 min-w-[18px] h-[18px] text-[8px] font-bold px-1" : ""} ${className}`}
    >
      {content}
    </span>
  );

  if (children) {
    return (
      <span className="relative inline-block">
        {children}
        {badgeElement}
      </span>
    );
  }

  return badgeElement;
};
