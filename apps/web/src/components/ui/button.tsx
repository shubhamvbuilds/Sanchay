import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "accent" | "secondary" | "ghost" | "danger" | undefined;
  size?: "sm" | "md" | "lg" | "icon" | "icon-sm" | undefined;
}

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary: "bg-fg text-bg hover:bg-fg/85",
  accent: "bg-accent text-accent-fg hover:bg-accent/90",
  secondary: "bg-surface text-fg border border-line-strong shadow-sm hover:bg-raised",
  ghost: "text-fg-2 hover:bg-raised hover:text-fg",
  danger: "bg-danger text-white hover:bg-danger/90",
};

const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-8 px-3 text-[13px] gap-1.5 rounded-lg",
  md: "h-9 px-4 text-[14px] gap-2 rounded-lg",
  lg: "h-12 px-5 text-[15px] gap-2 rounded-[10px]",
  icon: "h-9 w-9 rounded-lg",
  "icon-sm": "h-8 w-8 rounded-lg",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "secondary", size = "md", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap font-medium",
        "transition-[background-color,color,border-color,transform] duration-150 ease-out active:scale-[0.98]",
        "disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";
