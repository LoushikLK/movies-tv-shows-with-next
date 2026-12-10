import React from "react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, leftIcon, rightElement, id, className = "", ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
          >
            {label}
          </label>
        )}
        <div
          className={`relative flex items-center rounded-2xl liquid-glass-input transition-all duration-200 focus-within:ring-2 focus-within:ring-teal-400/70 ${
            error
              ? "!border-[var(--accent-danger)]"
              : "focus-within:border-[var(--accent-primary)]"
          }`}
        >
          {leftIcon && (
            <span className="pl-3.5 text-[var(--text-muted)] flex items-center">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`w-full bg-transparent px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none ${className}`}
            {...props}
          />
          {rightElement && (
            <span className="pr-2.5 flex items-center">{rightElement}</span>
          )}
        </div>
        {error && (
          <p className="text-xs font-medium text-[var(--accent-danger)]">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
