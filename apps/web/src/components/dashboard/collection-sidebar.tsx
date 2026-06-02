"use client";

import { useState } from "react";
import { useCollections, useCreateCollection, useDeleteCollection } from "@/hooks/use-collections";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { Collection } from "@sanchay/types";

interface CollectionSidebarProps {
  selectedCollectionId: string | null;
  onSelect: (id: string | null) => void;
}

export function CollectionSidebar({ selectedCollectionId, onSelect }: CollectionSidebarProps) {
  const { data: collections, isLoading } = useCollections();
  const createCollection = useCreateCollection();
  const deleteCollection = useDeleteCollection();
  const [newName, setNewName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [confirmCollection, setConfirmCollection] = useState<Collection | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    await createCollection.mutateAsync({ name: newName.trim() });
    setNewName("");
    setIsCreating(false);
  }

  async function handleDeleteConfirmed() {
    if (!confirmCollection) return;
    if (selectedCollectionId === confirmCollection.id) onSelect(null);
    await deleteCollection.mutateAsync(confirmCollection.id);
    setConfirmCollection(null);
  }

  return (
    <>
      <aside
        className={`flex h-full shrink-0 flex-col border-r border-[--color-sidebar-border] bg-[--color-sidebar-bg] transition-all duration-300 ${
          isCollapsed ? "w-14" : "w-52"
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center py-4 ${isCollapsed ? "justify-center px-0" : "justify-between px-4"}`}
        >
          {!isCollapsed && (
            <span className="text-lg font-bold text-[--color-sidebar-text]">Sanchay</span>
          )}
          <button
            onClick={() => setIsCollapsed((v) => !v)}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[--color-sidebar-text-muted] transition-colors hover:text-[--color-sidebar-text]"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className={`h-4 w-4 transition-transform duration-300 ${isCollapsed ? "rotate-180" : ""}`}
            >
              <path
                fillRule="evenodd"
                d="M11.78 5.22a.75.75 0 0 1 0 1.06L8.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        {/* Collections label */}
        {!isCollapsed && (
          <div className="px-3 pb-2">
            <p className="px-2 text-[11px] font-semibold uppercase tracking-widest text-[--color-sidebar-text-muted]">
              Collections
            </p>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2">
          {/* All Resources */}
          <div className="group relative">
            <button
              onClick={() => onSelect(null)}
              className={`flex w-full cursor-pointer items-center rounded-lg px-2.5 py-2 text-sm transition-colors ${
                isCollapsed ? "justify-center gap-0" : "gap-2.5"
              } ${
                selectedCollectionId === null
                  ? "bg-[--color-sidebar-active] font-medium text-[--color-sidebar-text]"
                  : "text-[--color-sidebar-text-muted] hover:bg-[--color-sidebar-active] hover:text-[--color-sidebar-text]"
              }`}
            >
              <span className="text-base">🗂️</span>
              {!isCollapsed && <span className="flex-1 text-left">All Resources</span>}
            </button>
            {isCollapsed && (
              <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 -translate-y-1/2 whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                All Resources
              </span>
            )}
          </div>

          {/* Loading skeletons */}
          {isLoading && !isCollapsed && (
            <div className="mt-1 space-y-1 px-1">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-8 animate-pulse rounded-lg bg-[--color-sidebar-active]" />
              ))}
            </div>
          )}

          {/* Collections list */}
          <div className="mt-0.5 space-y-0.5">
            {collections?.map((collection) => (
              <div key={collection.id} className="group relative">
                <button
                  onClick={() => onSelect(collection.id)}
                  className={`flex w-full items-center rounded-lg px-2.5 py-2 text-sm transition-colors ${
                    isCollapsed ? "justify-center gap-0 pr-2.5" : "gap-2.5 pr-7"
                  } ${
                    selectedCollectionId === collection.id
                      ? "bg-[--color-sidebar-active] font-medium text-[--color-sidebar-text]"
                      : "text-[--color-sidebar-text-muted] hover:bg-[--color-sidebar-active] hover:text-[--color-sidebar-text]"
                  }`}
                >
                  <span className="text-base">{collection.emoji}</span>
                  {!isCollapsed && (
                    <>
                      <span className="flex-1 truncate text-left">{collection.name}</span>
                      <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] text-[--color-sidebar-text-muted]">
                        {collection._count?.resources ?? 0}
                      </span>
                    </>
                  )}
                </button>

                {/* Tooltip when collapsed */}
                {isCollapsed && (
                  <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 -translate-y-1/2 whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                    {collection.name}
                  </span>
                )}

                {/* Delete button when expanded */}
                {!isCollapsed && collection.name !== "Unsorted" && (
                  <button
                    onClick={() => setConfirmCollection(collection)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-xs text-[--color-sidebar-text-muted] opacity-0 transition-all hover:text-red-400 group-hover:opacity-100"
                    title="Delete collection"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </nav>

        {/* Footer — hidden when collapsed */}
        {!isCollapsed && (
          <div className="p-3">
            {isCreating ? (
              <form onSubmit={handleCreate} className="flex flex-col gap-1.5">
                <input
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Collection name"
                  className="w-full rounded-lg border border-white/40 bg-white/10 px-2.5 py-1.5 text-sm text-[--color-sidebar-text] outline-none placeholder:text-[--color-sidebar-text-muted] focus:border-green-500"
                  onKeyDown={(e) => e.key === "Escape" && setIsCreating(false)}
                />
                <div className="flex gap-1">
                  <button
                    type="submit"
                    className="flex-1 cursor-pointer rounded-lg bg-green-500 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreating(false)}
                    className="cursor-pointer rounded-lg border border-white/20 px-3 py-1.5 text-sm text-[--color-sidebar-text-muted] transition-colors hover:text-[--color-sidebar-text]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={() => setIsCreating(true)}
                className="mb-2 w-full cursor-pointer rounded-lg border border-dashed border-white/20 px-2.5 py-1.5 text-left text-sm text-[--color-sidebar-text-muted] transition-colors hover:border-white/30 hover:text-[--color-sidebar-text]"
              >
                + New Collection
              </button>
            )}
            <button className="w-full cursor-pointer rounded-lg bg-green-500 px-3 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90">
              Upgrade Now
            </button>
          </div>
        )}
      </aside>

      <ConfirmDialog
        open={confirmCollection !== null}
        onOpenChange={(open) => !open && setConfirmCollection(null)}
        title="Delete collection"
        description={`Delete "${confirmCollection?.name}"? Resources will move to Unsorted.`}
        confirmLabel="Delete"
        isPending={deleteCollection.isPending}
        onConfirm={handleDeleteConfirmed}
      />
    </>
  );
}
