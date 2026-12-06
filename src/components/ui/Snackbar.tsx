import React from "react";
import { X } from "lucide-react";

interface SnackbarProps {
  isOpen?: boolean;
  open?: boolean;
  message: string;
  onClose: () => void;
  autoHideDuration?: number; // ms
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const Snackbar: React.FC<SnackbarProps> = ({
  isOpen,
  open,
  message,
  onClose,
  autoHideDuration = 4000,
  actionLabel,
  onAction,
  className = "",
}) => {
  const show = isOpen ?? open ?? false;

  React.useEffect(() => {
    if (show && autoHideDuration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, autoHideDuration);
      return () => clearTimeout(timer);
    }
  }, [show, autoHideDuration, onClose]);

  if (!show) return null;

  return (
    <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center justify-between gap-4 px-4 py-3 bg-bark text-cream rounded-xl shadow-lg border border-sand/10 min-w-[280px] max-w-[90vw] animate-toast-in ${className}`}>
      <span className="text-xs font-medium tracking-wide">{message}</span>
      
      <div className="flex items-center gap-2">
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="text-[10px] uppercase tracking-[.15em] font-semibold text-sand-light hover:text-cream cursor-pointer px-2 py-1 rounded transition-colors"
          >
            {actionLabel}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="text-cream/50 hover:text-cream cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <style>{`
        @keyframes toastIn {
          from {
            opacity: 0;
            transform: translate(-50%, 20px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }
        .animate-toast-in {
          animation: toastIn 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>
    </div>
  );
};
