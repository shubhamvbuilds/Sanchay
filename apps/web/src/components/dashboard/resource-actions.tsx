"use client";

import {
  Copy,
  ExternalLink,
  FolderInput,
  Inbox,
  Folder,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Trash2,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownSub,
  DropdownSubContent,
  DropdownSubTrigger,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import {
  useDeleteResource,
  useRefreshResource,
  useUpdateResource,
  useCreateResource,
} from "@/hooks/use-resources";
import { apiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Collection, Resource } from "@sanchay/types";

const ic = { size: 14, strokeWidth: 1.5 } as const;

export function ResourceActions({
  resource,
  collections,
  onEdit,
  className,
}: {
  resource: Resource;
  collections: Collection[];
  onEdit: () => void;
  className?: string | undefined;
}) {
  const del = useDeleteResource();
  const update = useUpdateResource();
  const refresh = useRefreshResource();
  const create = useCreateResource();

  async function remove() {
    try {
      await del.mutateAsync(resource.id);
      toast("Removed from library", {
        description: resource.title,
        action: {
          label: "Undo",
          onClick: () =>
            create.mutate({
              url: resource.url,
              collectionId: resource.collectionId,
              notes: resource.notes ?? undefined,
              tags: resource.tags,
            }),
        },
      });
    } catch (err) {
      toast.error(apiErrorMessage(err, "Couldn't remove it"));
    }
  }

  async function move(c: Collection) {
    try {
      await update.mutateAsync({ id: resource.id, data: { collectionId: c.id } });
      toast(`Moved to ${c.name}`);
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  }

  return (
    <Dropdown modal={false}>
      <DropdownTrigger asChild>
        <button
          aria-label="More actions"
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "text-fg-3 hover:bg-raised hover:text-fg data-[state=open]:bg-raised data-[state=open]:text-fg flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors",
            className,
          )}
        >
          <MoreHorizontal size={16} strokeWidth={1.5} />
        </button>
      </DropdownTrigger>
      <DropdownContent onClick={(e) => e.stopPropagation()}>
        <DropdownItem
          icon={<ExternalLink {...ic} />}
          onSelect={() => window.open(resource.url, "_blank", "noopener")}
        >
          Open link
        </DropdownItem>
        <DropdownItem
          icon={<Copy {...ic} />}
          onSelect={() => {
            navigator.clipboard.writeText(resource.url);
            toast("Link copied");
          }}
        >
          Copy link
        </DropdownItem>
        <DropdownItem icon={<Pencil {...ic} />} onSelect={onEdit}>
          Edit details
        </DropdownItem>
        <DropdownSub>
          <DropdownSubTrigger icon={<FolderInput {...ic} />}>Move to</DropdownSubTrigger>
          <DropdownSubContent>
            {collections.map((c) => (
              <DropdownItem
                key={c.id}
                icon={c.name === "Unsorted" ? <Inbox {...ic} /> : <Folder {...ic} />}
                onSelect={() => c.id !== resource.collectionId && move(c)}
              >
                <span className="flex-1 truncate">{c.name}</span>
                {c.id === resource.collectionId && <Check {...ic} className="text-fg-3" />}
              </DropdownItem>
            ))}
          </DropdownSubContent>
        </DropdownSub>
        <DropdownItem
          icon={<RefreshCw {...ic} />}
          onSelect={() => {
            refresh.mutate(resource.id);
            toast("Refreshing preview");
          }}
        >
          Refresh preview
        </DropdownItem>
        <DropdownSeparator />
        <DropdownItem danger icon={<Trash2 {...ic} />} onSelect={remove}>
          Remove
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}
