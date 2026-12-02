"use client";

import { useState } from "react";
import { StickyNote } from "lucide-react";
import { cn, hostname, shortDate, TYPE_LABEL } from "@/lib/utils";
import { Favicon } from "./favicon";
import { TypeIcon } from "./type-icon";
import { ResourceActions } from "./resource-actions";
import type { Collection, Resource } from "@sanchay/types";

interface CardProps {
  resource: Resource;
  collections: Collection[];
  showCollection?: boolean | undefined;
  onEdit: (r: Resource) => void;
  onTagClick?: ((tag: string) => void) | undefined;
}

/** The signature catalogue line: type · site · date, set in mono. */
function CatalogueLine({
  resource,
  collection,
}: {
  resource: Resource;
  collection?: Collection | undefined;
}) {
  return (
    <p className="text-fg-3 flex min-w-0 items-center gap-1.5 font-mono text-[12px] leading-4">
      <TypeIcon type={resource.type} size={12} className="shrink-0" />
      <span className="shrink-0">{TYPE_LABEL[resource.type] ?? "Link"}</span>
      <span aria-hidden>·</span>
      <span className="truncate">{hostname(resource.url)}</span>
      {collection && (
        <>
          <span aria-hidden>·</span>
          <span className="truncate">{collection.name}</span>
        </>
      )}
      <span aria-hidden>·</span>
      <time dateTime={resource.savedAt} className="shrink-0 tabular-nums">
        {shortDate(resource.savedAt)}
      </time>
    </p>
  );
}

function Tags({
  tags,
  onTagClick,
}: {
  tags: string[];
  onTagClick?: ((t: string) => void) | undefined;
}) {
  if (!tags.length) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {tags.slice(0, 4).map((tag) => (
        <button
          key={tag}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onTagClick?.(tag);
          }}
          className="bg-raised text-fg-2 hover:bg-line-strong hover:text-fg h-6 cursor-pointer rounded-md px-2 text-[12px] transition-colors"
        >
          {tag}
        </button>
      ))}
      {tags.length > 4 && (
        <span className="text-fg-3 h-6 px-1 text-[12px] leading-6">+{tags.length - 4}</span>
      )}
    </div>
  );
}

function Media({ resource }: { resource: Resource }) {
  const [failed, setFailed] = useState(false);
  if (resource.image && !failed) {
    return (
      <img
        src={resource.image}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    );
  }
  // No preview image: an index card with the site's mark.
  return (
    <div className="bg-raised flex h-full w-full flex-col justify-between p-4">
      <Favicon src={resource.favicon} url={resource.url} size={28} className="rounded-md" />
      <p className="text-fg-2 line-clamp-2 font-serif text-[20px] leading-6">{resource.title}</p>
    </div>
  );
}

export function ResourceCard({
  resource,
  collections,
  showCollection,
  onEdit,
  onTagClick,
}: CardProps) {
  const collection = showCollection
    ? collections.find((c) => c.id === resource.collectionId)
    : undefined;
  return (
    <article className="border-line bg-surface hover:border-line-strong hover:shadow-float group relative flex flex-col overflow-hidden rounded-2xl border shadow-sm transition-[border-color,box-shadow] duration-150">
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute inset-0 z-0 rounded-2xl"
        aria-label={resource.title}
      />
      <div className="border-line bg-raised pointer-events-none relative aspect-[1.91/1] overflow-hidden border-b">
        <Media resource={resource} />
      </div>
      <div className="pointer-events-none relative flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start gap-2">
          <Favicon src={resource.favicon} url={resource.url} size={16} className="mt-0.5" />
          <h3 className="text-fg line-clamp-2 flex-1 text-[15px] font-medium leading-5">
            {resource.title}
          </h3>
        </div>
        {resource.notes ? (
          <p className="text-fg-2 flex gap-1.5 text-[13px] leading-5">
            <StickyNote size={14} strokeWidth={1.5} className="text-fg-3 mt-[3px] shrink-0" />
            <span className="line-clamp-2">{resource.notes}</span>
          </p>
        ) : (
          resource.description && (
            <p className="text-fg-2 line-clamp-2 text-[13px] leading-5">{resource.description}</p>
          )
        )}
        <div className="pointer-events-auto relative mt-auto flex flex-col gap-3 pt-1">
          <Tags tags={resource.tags} onTagClick={onTagClick} />
          <CatalogueLine resource={resource} collection={collection} />
        </div>
      </div>
      <div className="bg-surface absolute right-2 top-2 z-10 rounded-lg opacity-0 shadow-sm transition-opacity duration-150 focus-within:opacity-100 group-hover:opacity-100 has-[[data-state=open]]:opacity-100 max-md:opacity-100">
        <ResourceActions
          resource={resource}
          collections={collections}
          onEdit={() => onEdit(resource)}
        />
      </div>
    </article>
  );
}

export function ResourceRow({
  resource,
  collections,
  showCollection,
  onEdit,
  onTagClick,
}: CardProps) {
  const collection = showCollection
    ? collections.find((c) => c.id === resource.collectionId)
    : undefined;
  return (
    <div className="hover:bg-raised/60 group relative flex items-center gap-3 px-4 py-3 transition-colors">
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute inset-0"
        aria-label={resource.title}
      />
      <Favicon src={resource.favicon} url={resource.url} size={20} />
      <div className="pointer-events-none min-w-0 flex-1">
        <p className="text-fg truncate text-[14px] font-medium leading-5">{resource.title}</p>
        <CatalogueLine resource={resource} collection={collection} />
      </div>
      <div className={cn("relative hidden max-w-[40%] lg:block")}>
        <Tags tags={resource.tags} onTagClick={onTagClick} />
      </div>
      <div className="relative opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 has-[[data-state=open]]:opacity-100 max-md:opacity-100">
        <ResourceActions
          resource={resource}
          collections={collections}
          onEdit={() => onEdit(resource)}
        />
      </div>
    </div>
  );
}
