"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { Loader2, Menu } from "lucide-react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useCollections } from "@/hooks/use-collections";
import { useFacets, useResources, type SortOrder } from "@/hooks/use-resources";
import { Sidebar } from "@/components/dashboard/sidebar";
import { AddLinkBar, type AddLinkBarHandle } from "@/components/dashboard/add-link-bar";
import { SearchBar } from "@/components/dashboard/search-bar";
import { FilterBar } from "@/components/dashboard/filter-bar";
import { ResourceGrid, type ViewMode } from "@/components/dashboard/resource-grid";
import { EditResourceDialog } from "@/components/dashboard/edit-resource-dialog";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";
import { Kbd } from "@/components/ui/input";
import { isHttpUrl, normalizeUrlInput } from "@/lib/utils";
import type { Resource, ResourceType } from "@sanchay/types";

const VALID_TYPES = new Set(["github", "video", "pdf", "article", "other"]);

function isTyping(el: EventTarget | null) {
  const t = el as HTMLElement | null;
  return (
    !!t &&
    (t.tagName === "INPUT" ||
      t.tagName === "TEXTAREA" ||
      t.tagName === "SELECT" ||
      t.isContentEditable)
  );
}

function Dashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const collectionId = params.get("c");
  const q = params.get("q") ?? "";
  const rawType = params.get("type");
  const type = rawType && VALID_TYPES.has(rawType) ? (rawType as ResourceType) : undefined;
  const tag = params.get("tag") ?? undefined;
  const sort = (params.get("sort") as SortOrder | null) ?? "newest";

  const setParams = useCallback(
    (patch: Record<string, string | null | undefined>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v) next.set(k, v);
        else next.delete(k);
      }
      const qs = next.toString();
      router.replace((qs ? `${pathname}?${qs}` : pathname) as Route, { scroll: false });
    },
    [params, pathname, router],
  );

  const [view, setView] = useState<ViewMode>("grid");
  const [mobileNav, setMobileNav] = useState(false);
  const [editing, setEditing] = useState<Resource | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const addRef = useRef<AddLinkBarHandle>(null);

  useEffect(() => {
    const saved = localStorage.getItem("sanchay:view");
    if (saved === "grid" || saved === "list") setView(saved);
  }, []);

  useCurrentUser();
  const collectionsQuery = useCollections();
  const collections = useMemo(() => collectionsQuery.data ?? [], [collectionsQuery.data]);
  const allFacets = useFacets();
  const facets = useFacets(collectionId ?? undefined);
  const resources = useResources({
    q: q || undefined,
    collection: collectionId ?? undefined,
    type,
    tag,
    sort,
  });

  const items = useMemo(() => resources.data?.pages.flatMap((p) => p.data) ?? [], [resources.data]);
  const total = resources.data?.pages[0]?.total;
  const current = collections.find((c) => c.id === collectionId);
  const hasFilters = Boolean(q || type || tag);

  // Keyboard: "/" search, "n" new link. Pasting a URL anywhere drops it in the add bar.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "n") {
        e.preventDefault();
        addRef.current?.focus();
      }
    }
    function onPaste(e: ClipboardEvent) {
      if (isTyping(e.target)) return;
      const text = e.clipboardData?.getData("text") ?? "";
      if (isHttpUrl(normalizeUrlInput(text))) {
        e.preventDefault();
        addRef.current?.fill(text.trim());
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("paste", onPaste);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("paste", onPaste);
    };
  }, []);

  function selectCollection(id: string | null) {
    setParams({ c: id, type: null, tag: null });
    setMobileNav(false);
  }

  const title = current?.name ?? "All links";
  const countLabel =
    total === undefined
      ? ""
      : hasFilters
        ? `${total} of ${facets.data?.total ?? total}`
        : `${total} ${total === 1 ? "link" : "links"}`;

  const sidebar = (
    <Sidebar
      collections={collectionsQuery.data}
      isLoading={collectionsQuery.isLoading}
      totalCount={allFacets.data?.total}
      selectedId={collectionId}
      onSelect={selectCollection}
    />
  );

  return (
    <div className="bg-bg flex h-dvh overflow-hidden">
      <aside className="border-line bg-sidebar hidden w-64 shrink-0 border-r md:block">
        {sidebar}
      </aside>

      {mobileNav && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="animate-fade absolute inset-0 bg-black/40"
            onClick={() => setMobileNav(false)}
          />
          <aside className="animate-rise border-line bg-sidebar shadow-float absolute inset-y-0 left-0 w-72 border-r">
            {sidebar}
          </aside>
        </div>
      )}

      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="border-line bg-bg/90 sticky top-0 z-20 flex h-14 items-center gap-2 border-b px-4 backdrop-blur md:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileNav(true)}
            aria-label="Open navigation"
          >
            <Menu size={18} strokeWidth={1.5} />
          </Button>
          <Logo />
        </div>

        <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-fg truncate font-serif text-[32px] font-normal leading-9 tracking-[-0.01em]">
                {title}
              </h1>
              <p className="text-fg-3 mt-1 h-5 font-mono text-[12px] tabular-nums leading-5">
                {countLabel}
              </p>
            </div>
            <SearchBar
              ref={searchRef}
              value={q}
              onChange={(v) => setParams({ q: v || null })}
              placeholder={current ? `Search ${current.name}` : "Search your library"}
              className="w-full sm:w-80"
            />
          </header>

          <AddLinkBar ref={addRef} collections={collections} collectionId={collectionId} />

          <FilterBar
            facets={facets.data}
            type={type}
            onType={(t) => setParams({ type: t ?? null })}
            tag={tag}
            onTag={(t) => setParams({ tag: t ?? null })}
            sort={sort}
            onSort={(s) => setParams({ sort: s === "newest" ? null : s })}
            view={view}
            onView={(v) => {
              setView(v);
              localStorage.setItem("sanchay:view", v);
            }}
          />

          <ResourceGrid
            resources={items}
            collections={collections}
            isLoading={resources.isLoading || (!resources.data && resources.fetchStatus !== "idle")}
            hasFilters={hasFilters}
            view={view}
            showCollection={!collectionId}
            onEdit={setEditing}
            onTagClick={(t) => setParams({ tag: tag === t ? null : t })}
            onClearFilters={() => setParams({ q: null, type: null, tag: null })}
            emptyAction={
              <p className="text-fg-3 mt-6 flex items-center gap-2 text-[13px]">
                <Kbd>N</Kbd> new link <span className="mx-1">·</span> <Kbd>/</Kbd> search
              </p>
            }
          />

          {resources.isError && (
            <p className="text-danger text-center text-[14px]">
              Couldn&apos;t load your library. Check that the API is running, then try again
            </p>
          )}

          {resources.hasNextPage && (
            <div className="flex justify-center">
              <Button
                onClick={() => resources.fetchNextPage()}
                disabled={resources.isFetchingNextPage}
              >
                {resources.isFetchingNextPage && (
                  <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
                )}
                Load more
              </Button>
            </div>
          )}
        </div>
      </main>

      <EditResourceDialog
        resource={editing}
        collections={collections}
        onClose={() => setEditing(null)}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense>
      <Dashboard />
    </Suspense>
  );
}
