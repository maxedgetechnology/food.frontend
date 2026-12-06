import React from "react";

interface SkeletonProps {
  variant?: "text" | "circular" | "rectangular";
  width?: string | number;
  height?: string | number;
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = "rectangular",
  width,
  height,
  className = "",
}) => {
  const shapeClass =
    variant === "circular"
      ? "rounded-full"
      : variant === "text"
      ? "rounded-full h-3 w-1/3"
      : "rounded-xl";

  const sizeStyle: React.CSSProperties = {
    width: typeof width === "number" ? `${width}px` : width,
    height: typeof height === "number" ? `${height}px` : height,
  };

  return (
    <div
      className={`skel ${shapeClass} ${className}`}
      style={sizeStyle}
    >
      <style>{`
        .skel {
          background: linear-gradient(90deg, #EDE6D8 25%, #F5F0E8 50%, #EDE6D8 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }

        @keyframes shimmer {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }
      `}</style>
    </div>
  );
};
