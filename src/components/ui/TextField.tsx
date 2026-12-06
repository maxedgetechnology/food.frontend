import React from "react";
import { AlertCircle, CheckCircle } from "lucide-react";

interface TextFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement>, "type"> {
  label?: string;
  type?: string; // "text", "email", "password", "textarea", "number", etc.
  helperText?: string;
  error?: string;
  success?: string;
  startAdornment?: React.ReactNode;
  endAdornment?: React.ReactNode;
  rows?: number;
}

export const TextField = React.forwardRef<
  HTMLInputElement & HTMLTextAreaElement,
  TextFieldProps
>(
  (
    {
      label,
      type = "text",
      helperText,
      error,
      success,
      startAdornment,
      endAdornment,
      rows = 3,
      disabled = false,
      className = "",
      ...props
    },
    ref
  ) => {
    // Style configurations based on state
    let wrapperBorder = "border-sand/20 bg-ivory focus-within:border-olive focus-within:ring-1 focus-within:ring-olive/20";
    let labelColor = "text-forest";

    if (error) {
      wrapperBorder = "border-terracotta/30 bg-terracotta/3 focus-within:border-terracotta";
      labelColor = "text-terracotta";
    } else if (success) {
      wrapperBorder = "border-olive/30 bg-olive/3 focus-within:border-olive";
      labelColor = "text-olive";
    } else if (disabled) {
      wrapperBorder = "border-sand/15 bg-ivory-dark cursor-not-allowed";
      labelColor = "text-bark/30";
    }

    const inputClasses = `
      w-full bg-transparent text-sm text-forest placeholder-bark/25 outline-none border-none py-2.5
      ${startAdornment ? "pl-2" : "pl-4"}
      ${endAdornment ? "pr-2" : "pr-4"}
      ${disabled ? "cursor-not-allowed text-bark/30" : ""}
    `.trim();

    const isTextArea = type === "textarea";

    return (
      <div className={`w-full flex flex-col gap-1.5 ${className}`}>
        {label && (
          <label className={`text-xs font-medium ${labelColor}`}>
            {label}
          </label>
        )}
        <div
          className={`relative flex items-center border rounded-lg overflow-hidden transition-all ${wrapperBorder}`}
        >
          {startAdornment && (
            <span className="pl-3.5 flex items-center justify-center text-bark/30 text-sm select-none">
              {startAdornment}
            </span>
          )}

          {isTextArea ? (
            <textarea
              ref={ref as any}
              disabled={disabled}
              rows={rows}
              className={`${inputClasses} resize-none`}
              {...(props as any)}
            />
          ) : (
            <input
              ref={ref as any}
              type={type}
              disabled={disabled}
              className={inputClasses}
              {...(props as any)}
            />
          )}

          {endAdornment && (
            <span className="pr-3.5 flex items-center justify-center text-bark/30 text-sm select-none">
              {endAdornment}
            </span>
          )}
        </div>

        {error && (
          <p className="text-[11px] text-terracotta flex items-center gap-1 mt-0.5">
            <AlertCircle className="w-3.5 h-3.5" />
            {error}
          </p>
        )}

        {success && !error && (
          <p className="text-[11px] text-olive flex items-center gap-1 mt-0.5">
            <CheckCircle className="w-3.5 h-3.5" />
            {success}
          </p>
        )}

        {helperText && !error && !success && (
          <p className="text-[11px] text-bark/40 mt-0.5">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

TextField.displayName = "TextField";
