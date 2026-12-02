"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Kbd } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string | undefined;
  className?: string | undefined;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar(
  { value, onChange, placeholder = "Search", className },
  ref,
) {
  const [local, setLocal] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setLocal(value), [value]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function update(next: string) {
    setLocal(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(next), 250);
  }

  return (
    <div className={cn("relative", className)}>
      <Search
        size={16}
        strokeWidth={1.5}
        className="text-fg-3 pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
      />
      <input
        ref={ref}
        type="search"
        value={local}
        onChange={(e) => update(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            update("");
            onChange("");
            (e.target as HTMLInputElement).blur();
          }
        }}
        placeholder={placeholder}
        aria-label="Search"
        className="border-line bg-surface text-fg placeholder:text-fg-3 focus:border-fg-3 focus:ring-line h-9 w-full rounded-lg border pl-9 pr-9 text-[14px] outline-none transition-[border-color,box-shadow] duration-150 focus:ring-4"
      />
      {local ? (
        <button
          type="button"
          onClick={() => {
            setLocal("");
            onChange("");
          }}
          className="text-fg-3 hover:bg-raised hover:text-fg absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md"
          aria-label="Clear search"
        >
          <X size={14} strokeWidth={1.5} />
        </button>
      ) : (
        <Kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 max-sm:hidden">
          /
        </Kbd>
      )}
    </div>
  );
});
