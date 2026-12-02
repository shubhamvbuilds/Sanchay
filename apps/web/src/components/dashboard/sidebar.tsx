"use client";

import { useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import {
  Folder,
  FolderPlus,
  Inbox,
  Library,
  LogOut,
  MoreHorizontal,
  Pencil,
  Settings,
  Trash2,
  ChevronsUpDown,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/brand/logo";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import {
  useCreateCollection,
  useDeleteCollection,
  useUpdateCollection,
} from "@/hooks/use-collections";
import { apiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Collection } from "@sanchay/types";

const ic = { size: 16, strokeWidth: 1.5 } as const;

interface SidebarProps {
  collections: Collection[] | undefined;
  isLoading: boolean;
  totalCount: number | undefined;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

function NavRow({
  active,
  icon,
  label,
  count,
  onClick,
  children,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  count?: number | undefined;
  onClick: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="group relative">
      <button
        onClick={onClick}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-[14px] transition-colors",
          active
            ? "bg-surface text-fg ring-line font-medium shadow-sm ring-1"
            : "text-fg-2 hover:bg-raised hover:text-fg dark:hover:bg-surface",
        )}
      >
        <span className={cn("flex w-4 justify-center", active ? "text-fg" : "text-fg-3")}>
          {icon}
        </span>
        <span className="flex-1 truncate text-left">{label}</span>
        {count !== undefined && (
          <span
            className={cn(
              "text-fg-3 font-mono text-[12px] tabular-nums",
              Boolean(children) && "group-hover:invisible",
            )}
          >
            {count}
          </span>
        )}
      </button>
      {children}
    </div>
  );
}

export function Sidebar({
  collections,
  isLoading,
  totalCount,
  selectedId,
  onSelect,
}: SidebarProps) {
  const { data: session } = useSession();
  const create = useCreateCollection();
  const update = useUpdateCollection();
  const del = useDeleteCollection();
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [toDelete, setToDelete] = useState<Collection | null>(null);

  const unsorted = collections?.find((c) => c.name === "Unsorted");
  const others = collections?.filter((c) => c.name !== "Unsorted") ?? [];

  async function submitCreate(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return setCreating(false);
    try {
      const c = await create.mutateAsync({ name });
      setNewName("");
      setCreating(false);
      onSelect(c.id);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Couldn't create collection"));
    }
  }

  async function submitRename(e: React.FormEvent, c: Collection) {
    e.preventDefault();
    const name = renameValue.trim();
    setRenaming(null);
    if (!name || name === c.name) return;
    try {
      await update.mutateAsync({ id: c.id, data: { name } });
    } catch (err) {
      toast.error(apiErrorMessage(err, "Couldn't rename"));
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    try {
      if (selectedId === toDelete.id) onSelect(null);
      await del.mutateAsync(toDelete.id);
      toast(`Deleted ${toDelete.name}`, { description: "Its links moved to Unsorted" });
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setToDelete(null);
    }
  }

  const user = session?.user;
  const initial = (user?.name ?? user?.email ?? "?")[0]?.toUpperCase();

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex h-14 shrink-0 items-center px-4">
        <Link href="/dashboard" onClick={() => onSelect(null)}>
          <Logo />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-4">
        <div className="flex flex-col gap-0.5">
          <NavRow
            active={selectedId === null}
            icon={<Library {...ic} />}
            label="All links"
            count={totalCount}
            onClick={() => onSelect(null)}
          />
          {unsorted && (
            <NavRow
              active={selectedId === unsorted.id}
              icon={<Inbox {...ic} />}
              label="Unsorted"
              count={unsorted._count?.resources ?? 0}
              onClick={() => onSelect(unsorted.id)}
            />
          )}
        </div>

        <div className="mb-2 mt-6 flex h-6 items-center justify-between pl-2 pr-1">
          <span className="text-fg-3 text-[12px] font-medium">Collections</span>
          <button
            onClick={() => setCreating(true)}
            className="text-fg-3 hover:bg-raised hover:text-fg flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-colors"
            aria-label="New collection"
            title="New collection"
          >
            <FolderPlus size={14} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex flex-col gap-0.5">
          {isLoading &&
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-raised mx-2 my-2 h-4 rounded" />
            ))}

          {others.map((c) =>
            renaming === c.id ? (
              <form key={c.id} onSubmit={(e) => submitRename(e, c)}>
                <input
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={(e) => submitRename(e, c)}
                  onKeyDown={(e) => e.key === "Escape" && setRenaming(null)}
                  maxLength={50}
                  className="border-fg-3 bg-surface text-fg h-8 w-full rounded-lg border px-2 text-[14px] outline-none"
                />
              </form>
            ) : (
              <NavRow
                key={c.id}
                active={selectedId === c.id}
                icon={<Folder {...ic} />}
                label={c.name}
                count={c._count?.resources ?? 0}
                onClick={() => onSelect(c.id)}
              >
                <Dropdown modal={false}>
                  <DropdownTrigger asChild>
                    <button
                      aria-label={`${c.name} options`}
                      className="text-fg-3 hover:bg-line hover:text-fg absolute right-1 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100"
                    >
                      <MoreHorizontal size={14} strokeWidth={1.5} />
                    </button>
                  </DropdownTrigger>
                  <DropdownContent align="start">
                    <DropdownItem
                      icon={<Pencil size={14} strokeWidth={1.5} />}
                      onSelect={() => {
                        setRenameValue(c.name);
                        setRenaming(c.id);
                      }}
                    >
                      Rename
                    </DropdownItem>
                    <DropdownItem
                      danger
                      icon={<Trash2 size={14} strokeWidth={1.5} />}
                      onSelect={() => setToDelete(c)}
                    >
                      Delete
                    </DropdownItem>
                  </DropdownContent>
                </Dropdown>
              </NavRow>
            ),
          )}

          {creating ? (
            <form onSubmit={submitCreate}>
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onBlur={submitCreate}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setNewName("");
                    setCreating(false);
                  }
                }}
                placeholder="Collection name"
                maxLength={50}
                className="border-fg-3 bg-surface text-fg placeholder:text-fg-3 h-8 w-full rounded-lg border px-2 text-[14px] outline-none"
              />
            </form>
          ) : (
            !isLoading &&
            others.length === 0 && (
              <button
                onClick={() => setCreating(true)}
                className="text-fg-3 hover:bg-raised hover:text-fg flex h-8 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-[14px] transition-colors"
              >
                <span className="flex w-4 justify-center">
                  <FolderPlus {...ic} />
                </span>
                New collection
              </button>
            )
          )}
        </div>
      </nav>

      <div className="border-line shrink-0 border-t p-2">
        <Link
          href="/settings"
          className="text-fg-2 hover:bg-raised hover:text-fg flex h-8 items-center gap-2.5 rounded-lg px-2 text-[14px] transition-colors"
        >
          <span className="text-fg-3 flex w-4 justify-center">
            <Settings {...ic} />
          </span>
          Settings
        </Link>
        <Dropdown>
          <DropdownTrigger asChild>
            <button className="hover:bg-raised data-[state=open]:bg-raised mt-0.5 flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-left transition-colors">
              {user?.image ? (
                <img
                  src={user.image}
                  alt=""
                  className="h-6 w-6 rounded-full"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="bg-fg text-bg flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-medium">
                  {initial}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="text-fg block truncate text-[13px] font-medium leading-4">
                  {user?.name ?? "Account"}
                </span>
                <span className="text-fg-3 block truncate text-[12px] leading-4">
                  {user?.email}
                </span>
              </span>
              <ChevronsUpDown size={14} strokeWidth={1.5} className="text-fg-3" />
            </button>
          </DropdownTrigger>
          <DropdownContent align="start" side="top" className="w-56">
            <DropdownLabel>{user?.email}</DropdownLabel>
            <DropdownSeparator />
            <DropdownItem icon={<Settings size={14} strokeWidth={1.5} />} asChild>
              <Link href="/settings">Settings</Link>
            </DropdownItem>
            <DropdownItem
              icon={<LogOut size={14} strokeWidth={1.5} />}
              onSelect={() => signOut({ callbackUrl: "/" })}
            >
              Sign out
            </DropdownItem>
          </DropdownContent>
        </Dropdown>
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Delete ${toDelete?.name ?? "collection"}?`}
        description="The collection goes away. Its links stay in your library and move to Unsorted."
        confirmLabel="Delete collection"
        isPending={del.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
