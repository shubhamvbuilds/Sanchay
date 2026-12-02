"use client";

import { LayoutGrid, List, X } from "lucide-react";
import { cn, TYPE_LABEL, TYPE_ORDER } from "@/lib/utils";
import type { ResourceFacets, ResourceType } from "@sanchay/types";
import type { SortOrder } from "@/hooks/use-resources";
import type { ViewMode } from "./resource-grid";
import { TypeIcon } from "./type-icon";

interface FilterBarProps {
  facets: ResourceFacets | undefined;
  type: ResourceType | undefined;
  onType: (t: ResourceType | undefined) => void;
  tag: string | undefined;
  onTag: (t: string | undefined) => void;
  sort: SortOrder;
  onSort: (s: SortOrder) => void;
  view: ViewMode;
  onView: (v: ViewMode) => void;
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-[13px] transition-colors",
        active
          ? "border-fg bg-fg text-bg"
          : "border-line bg-surface text-fg-2 hover:border-line-strong hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}

export function FilterBar({
  facets,
  type,
  onType,
  tag,
  onTag,
  sort,
  onSort,
  view,
  onView,
}: FilterBarProps) {
  const types = TYPE_ORDER.filter((t) => (facets?.types[t] ?? 0) > 0);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex min-w-0 basis-full flex-wrap items-center gap-2 sm:flex-1 sm:basis-0">
        <Chip active={!type} onClick={() => onType(undefined)}>
          All
          <span className="font-mono text-[12px] tabular-nums opacity-60">
            {facets?.total ?? ""}
          </span>
        </Chip>
        {types.map((t) => (
          <Chip key={t} active={type === t} onClick={() => onType(type === t ? undefined : t)}>
            <TypeIcon type={t} size={14} />
            {TYPE_LABEL[t]}
            <span className="font-mono text-[12px] tabular-nums opacity-60">
              {facets?.types[t]}
            </span>
          </Chip>
        ))}
        {tag && (
          <button
            onClick={() => onTag(undefined)}
            className="bg-accent-soft text-accent flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium"
            aria-label={`Remove tag filter ${tag}`}
          >
            Tag: {tag}
            <X size={14} strokeWidth={1.5} />
          </button>
        )}
      </div>
      <div className="ml-auto flex items-center gap-2">
        <select
          value={sort}
          onChange={(e) => onSort(e.target.value as SortOrder)}
          aria-label="Sort"
          className="border-line bg-surface text-fg-2 hover:border-line-strong h-8 cursor-pointer rounded-lg border px-2 text-[13px] outline-none"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="title">Title A–Z</option>
        </select>
        <div
          className="border-line bg-surface flex rounded-lg border p-0.5"
          role="radiogroup"
          aria-label="View"
        >
          {(
            [
              ["grid", LayoutGrid, "Grid view"],
              ["list", List, "List view"],
            ] as const
          ).map(([v, Icon, label]) => (
            <button
              key={v}
              role="radio"
              aria-checked={view === v}
              aria-label={label}
              title={label}
              onClick={() => onView(v)}
              className={cn(
                "flex h-6 w-7 cursor-pointer items-center justify-center rounded-md transition-colors",
                view === v ? "bg-raised text-fg" : "text-fg-3 hover:text-fg",
              )}
            >
              <Icon size={14} strokeWidth={1.5} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
