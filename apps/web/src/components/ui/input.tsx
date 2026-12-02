import * as React from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-lg border border-line-strong bg-surface px-3 text-[14px] text-fg placeholder:text-fg-3 outline-none transition-[border-color,box-shadow] duration-150 focus:border-fg-3 focus:ring-4 focus:ring-line";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(inputClass, "h-9", className)} {...props} />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(inputClass, "resize-none py-2 leading-5", className)}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string | undefined;
  htmlFor?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-fg-2 text-[13px] font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="text-fg-3 text-[12px]">{hint}</p>}
    </div>
  );
}

export function Kbd({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string | undefined;
}) {
  return (
    <kbd
      className={cn(
        "border-line-strong bg-surface text-fg-3 inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border px-1 font-mono text-[11px] shadow-[inset_0_-1px_0_var(--line)]",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
