"use client";

import { ResourceCard, ResourceRow } from "./resource-card";
import type { Collection, Resource } from "@sanchay/types";

export type ViewMode = "grid" | "list";

interface ResourceGridProps {
  resources: Resource[];
  collections?: Collection[] | undefined;
  isLoading: boolean;
  hasFilters: boolean;
  view?: ViewMode | undefined;
  showCollection?: boolean | undefined;
  onEdit?: ((r: Resource) => void) | undefined;
  onTagClick?: ((tag: string) => void) | undefined;
  onClearFilters?: (() => void) | undefined;
  emptyAction?: React.ReactNode | undefined;
}

export function ResourceGrid({
  resources,
  collections = [],
  isLoading,
  hasFilters,
  view = "grid",
  showCollection,
  onEdit = () => undefined,
  onTagClick,
  onClearFilters,
  emptyAction,
}: ResourceGridProps) {
  if (isLoading) {
    return view === "grid" ? (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(272px,1fr))] gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            data-skeleton
            className="border-line bg-surface overflow-hidden rounded-2xl border"
          >
            <div className="bg-raised aspect-[1.91/1]" />
            <div className="flex flex-col gap-2 p-4">
              <div className="bg-raised h-4 w-4/5 rounded" />
              <div className="bg-raised h-3 w-3/5 rounded" />
            </div>
          </div>
        ))}
      </div>
    ) : (
      <div className="divide-line border-line bg-surface divide-y rounded-2xl border">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} data-skeleton className="flex h-16 items-center gap-3 px-4">
            <div className="bg-raised h-5 w-5 rounded" />
            <div className="bg-raised h-4 w-1/2 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (resources.length === 0) {
    return (
      <div className="border-line-strong flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-20 text-center">
        <h3 className="text-fg font-serif text-[24px] leading-7">
          {hasFilters ? "No results found" : "No resources yet"}
        </h3>
        <p className="text-fg-2 mt-2 max-w-sm text-[14px] leading-5">
          {hasFilters
            ? "Try a different search term or clear filters"
            : "Paste a URL in the bar above to save your first resource. Repos, videos, articles and PDFs all work"}
        </p>
        {hasFilters && onClearFilters && (
          <button
            onClick={onClearFilters}
            className="text-fg decoration-line-strong hover:decoration-fg mt-4 cursor-pointer text-[14px] font-medium underline underline-offset-4"
          >
            Clear filters
          </button>
        )}
        {!hasFilters && emptyAction}
      </div>
    );
  }

  if (view === "list") {
    return (
      <div className="divide-line border-line bg-surface divide-y overflow-hidden rounded-2xl border shadow-sm">
        {resources.map((r) => (
          <ResourceRow
            key={r.id}
            resource={r}
            collections={collections}
            showCollection={showCollection}
            onEdit={onEdit}
            onTagClick={onTagClick}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(272px,1fr))] gap-4">
      {resources.map((r) => (
        <ResourceCard
          key={r.id}
          resource={r}
          collections={collections}
          showCollection={showCollection}
          onEdit={onEdit}
          onTagClick={onTagClick}
        />
      ))}
    </div>
  );
}
