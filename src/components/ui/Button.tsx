import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "contained" | "outlined" | "ghost" | "dark" | "accent" | "secondary";
  size?: "xs" | "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      variant = "contained",
      size = "sm",
      loading = false,
      icon,
      iconPosition = "left",
      startIcon,
      endIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const leftIcon = startIcon ?? (iconPosition === "left" ? icon : undefined);
    const rightIcon = endIcon ?? (iconPosition === "right" ? icon : undefined);

    // Base styles
    let baseStyles =
      "inline-flex items-center justify-center font-sans font-medium uppercase tracking-[.12em] transition-all rounded-full cursor-pointer select-none active:scale-[.97] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100";

    // Size variants
    const sizes = {
      xs: "text-[10px] tracking-[.1em] px-3.5 py-1.5",
      sm: "text-xs px-5 py-2.5",
      md: "text-sm px-7 py-3",
      lg: "text-base px-9 py-3.5",
    };

    // Color/Style variants
    const variants = {
      contained:
        "bg-forest text-cream hover:bg-forest-dark transition-colors border border-transparent",
      secondary:
        "bg-olive text-cream hover:bg-olive-light transition-colors border border-transparent",
      accent:
        "bg-terracotta text-cream hover:bg-terracotta-dark transition-colors border border-transparent",
      dark:
        "bg-bark text-cream hover:brightness-110 transition-all border border-transparent",
      outlined:
        "border border-forest/20 text-forest hover:bg-forest/5 transition-all bg-transparent",
      ghost:
        "text-forest hover:bg-forest/5 transition-colors bg-transparent border border-transparent",
    };

    // Render loading indicator
    const renderLoader = () => (
      <span
          className="w-3.5 h-3.5 border-2 border-current/30 border-t-current rounded-full mr-2"
          style={{ animation: "spin .6s linear infinite" }}
      />
    );

    const isIconOnly = children === undefined || children === null;

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`${baseStyles} ${sizes[size]} ${variants[variant]} ${
          isIconOnly && size === "sm" ? "w-10 h-10 p-0 rounded-full" : ""
        } ${className}`}
        style={loading ? { pointerEvents: "none" } : undefined}
        {...props}
      >
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
        {loading && renderLoader()}
        {!loading && leftIcon && (
          <span className={isIconOnly ? "" : "mr-2"}>{leftIcon}</span>
        )}
        {children}
        {!loading && rightIcon && (
          <span className={isIconOnly ? "" : "ml-2"}>{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
