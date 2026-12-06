import React from "react";

interface AvatarProps {
  src?: string;
  alt?: string;
  initials?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  variant?: "circular" | "rounded";
  status?: "online" | "pulse" | "offline";
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = "",
  initials,
  size = "md",
  variant = "circular",
  status,
  className = "",
}) => {
  const sizeClasses = {
    xs: "w-6 h-6 text-[8px]",
    sm: "w-8 h-8 text-[9px]",
    md: "w-10 h-10 text-xs",
    lg: "w-12 h-12 text-sm",
    xl: "w-16 h-16 text-lg",
  };

  const shapeClass = variant === "circular" ? "rounded-full" : "rounded-xl";

  const statusColors = {
    online: "bg-olive",
    pulse: "bg-terracotta animate-pulse",
    offline: "bg-bark/25",
  };

  return (
    <div className={`relative inline-block select-none ${className}`}>
      <div
        className={`overflow-hidden bg-olive/12 flex items-center justify-center font-serif text-olive font-semibold border border-sand/5 ${shapeClass} ${sizeClasses[size]}`}
      >
        {src ? (
          <img src={src} alt={alt} className="w-full h-full object-cover" />
        ) : (
          initials || "?"
        )}
      </div>
      {status && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-cream ${statusColors[status]}`}
        />
      )}
    </div>
  );
};

interface AvatarGroupProps {
  children: React.ReactNode;
  max?: number;
  className?: string;
}

export const AvatarGroup: React.FC<AvatarGroupProps> = ({
  children,
  max = 3,
  className = "",
}) => {
  const childrenArray = React.Children.toArray(children);
  const visibleAvatars = childrenArray.slice(0, max);
  const remainingCount = childrenArray.length - max;

  return (
    <div className={`flex -space-x-2 items-center ${className}`}>
      {visibleAvatars.map((child, idx) => {
        if (!React.isValidElement(child)) return child;
        const typedChild = child as React.ReactElement<{ className?: string }>;
        return React.cloneElement(typedChild, {
          className: `${typedChild.props.className || ""} border-2 border-cream`,
        });
      })}
      {remainingCount > 0 && (
        <div className="w-9 h-9 rounded-full bg-sand/15 flex items-center justify-center border-2 border-cream text-bark/30 text-[10px] font-medium select-none">
          +{remainingCount}
        </div>
      )}
    </div>
  );
};
