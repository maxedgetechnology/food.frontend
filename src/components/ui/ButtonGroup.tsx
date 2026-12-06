import React from "react";

interface ButtonGroupProps {
  children: React.ReactNode;
  variant?: "square" | "pill" | "borderless";
  className?: string;
}

export const ButtonGroup: React.FC<ButtonGroupProps> = ({
  children,
  variant = "square",
  className = "",
}) => {
  const roundStyle =
    variant === "pill"
      ? "rounded-full"
      : variant === "borderless"
      ? "rounded-lg"
      : "rounded-lg";

  const borderStyle =
    variant === "borderless" ? "" : "border border-sand/15 overflow-hidden";

  return (
    <div className={`inline-flex ${roundStyle} ${borderStyle} ${className}`}>
      {React.Children.map(children, (child, idx) => {
        if (!React.isValidElement(child)) return child;
        const typedChild = child as React.ReactElement<{ className?: string; style?: React.CSSProperties }>;

        // Custom style adjustments for children
        let childClass = typedChild.props.className || "";
        const isFirst = idx === 0;
        const isLast = idx === React.Children.count(children) - 1;

        // Remove rounded corners except for the group edges
        const borderClasses = `
          rounded-none 
          ${!isFirst && variant !== "borderless" ? "border-l border-sand/15" : ""} 
        `.trim();

        return React.cloneElement(typedChild, {
          className: `${childClass} ${borderClasses}`,
          style: {
            ...typedChild.props.style,
            borderRadius: isFirst
              ? variant === "pill"
                ? "9999px 0 0 9999px"
                : "8px 0 0 8px"
              : isLast
              ? variant === "pill"
                ? "0 9999px 9999px 0"
                : "0 8px 8px 0"
              : "0",
          },
        });
      })}
    </div>
  );
};
