import React from "react";
import { X } from "lucide-react";

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  scrollable?: boolean;
  className?: string;
  disableClickOutside?: boolean;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  scrollable = false,
  className = "",
  disableClickOutside = false,
}) => {
  // Prevent background scrolling when open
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-forest/50 backdrop-blur-sm transition-opacity duration-300"
        onClick={disableClickOutside ? undefined : onClose}
      />

      {/* Box */}
      <div
        className={`relative bg-cream border border-sand/15 w-full max-w-lg rounded-2xl shadow-xl z-10 flex flex-col overflow-hidden max-h-[90vh] animate-modal-in ${className}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-sand/10">
          {title ? (
            <h3 className="font-serif text-lg font-semibold text-forest">
              {title}
            </h3>
          ) : (
            <div />
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center hover:bg-ivory-dark transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 text-forest" />
          </button>
        </div>

        {/* Content */}
        <div
          className={`px-6 py-5 text-sm text-bark/70 leading-relaxed ${
            scrollable ? "overflow-y-auto" : ""
          }`}
        >
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-6 py-4 border-t border-sand/10 bg-ivory/20 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 [&>*]:w-full sm:[&>*]:w-auto">
            {footer}
          </div>
        )}
      </div>

      <style>{`
        @keyframes modalIn {
          from {
            opacity: 0;
            transform: translateY(16px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-modal-in {
          animation: modalIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>
    </div>
  );
};
