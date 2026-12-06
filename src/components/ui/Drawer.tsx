import React from "react";
import { X } from "lucide-react";

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  anchor?: "left" | "right";
  children: React.ReactNode;
  className?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  anchor = "left",
  children,
  className = "",
}) => {
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const slideClass =
    anchor === "left"
      ? isOpen
        ? "translate-x-0"
        : "-translate-x-full"
      : isOpen
      ? "translate-x-0"
      : "translate-x-full";

  const anchorClass = anchor === "left" ? "left-0" : "right-0";

  return (
    <div
      className={`fixed inset-0 z-50 transition-all duration-300 ${
        isOpen ? "visible" : "invisible"
      }`}
    >
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-forest/40 backdrop-blur-xs transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`fixed top-0 bottom-0 w-80 max-w-[85vw] bg-cream border-sand/15 z-10 shadow-2xl flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${anchorClass} ${slideClass} ${
          anchor === "left" ? "border-r" : "border-l"
        } ${className}`}
      >
        <div className="flex items-center justify-between p-4 border-b border-sand/10">
          <h4 className="font-serif text-base font-semibold text-forest">
            {title || ""}
          </h4>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center hover:bg-ivory-dark transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 text-forest" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 text-sm text-bark/70">
          {children}
        </div>
      </div>
    </div>
  );
};
