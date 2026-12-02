"use client";

import * as React from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { cn } from "@/lib/utils";

export const Dropdown = Menu.Root;
export const DropdownTrigger = Menu.Trigger;

export function DropdownContent({
  className,
  align = "end",
  ...props
}: React.ComponentPropsWithoutRef<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content
        align={align}
        sideOffset={6}
        className={cn(
          "animate-fade border-line bg-surface shadow-float z-50 min-w-44 rounded-xl border p-1",
          className,
        )}
        {...props}
      />
    </Menu.Portal>
  );
}

export function DropdownItem({
  className,
  danger,
  icon,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof Menu.Item> & {
  danger?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <Menu.Item
      className={cn(
        "flex h-8 cursor-pointer select-none items-center gap-2 rounded-lg px-2 text-[13px] outline-none",
        danger
          ? "text-danger data-[highlighted]:bg-danger/10"
          : "text-fg data-[highlighted]:bg-raised",
        className,
      )}
      {...props}
    >
      {icon && (
        <span className={cn("flex w-4 justify-center", !danger && "text-fg-3")}>{icon}</span>
      )}
      {children}
    </Menu.Item>
  );
}

export function DropdownLabel({ children }: { children: React.ReactNode }) {
  return <Menu.Label className="text-fg-3 px-2 pb-1 pt-2 text-[12px]">{children}</Menu.Label>;
}

export function DropdownSeparator() {
  return <Menu.Separator className="bg-line my-1 h-px" />;
}

export const DropdownSub = Menu.Sub;
export function DropdownSubTrigger({
  children,
  icon,
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <Menu.SubTrigger className="text-fg data-[highlighted]:bg-raised data-[state=open]:bg-raised flex h-8 cursor-pointer select-none items-center gap-2 rounded-lg px-2 text-[13px] outline-none">
      {icon && <span className="text-fg-3 flex w-4 justify-center">{icon}</span>}
      {children}
    </Menu.SubTrigger>
  );
}
export function DropdownSubContent(props: React.ComponentPropsWithoutRef<typeof Menu.SubContent>) {
  return (
    <Menu.Portal>
      <Menu.SubContent
        sideOffset={6}
        className="animate-fade border-line bg-surface shadow-float z-50 max-h-72 min-w-44 overflow-y-auto rounded-xl border p-1"
        {...props}
      />
    </Menu.Portal>
  );
}
