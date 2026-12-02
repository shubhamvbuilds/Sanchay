"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, Input, Textarea, inputClass } from "@/components/ui/input";
import { useUpdateResource } from "@/hooks/use-resources";
import { apiErrorMessage } from "@/lib/api";
import { cn, hostname, parseTags, TYPE_LABEL, TYPE_ORDER } from "@/lib/utils";
import type { Collection, Resource, ResourceType } from "@sanchay/types";

export function EditResourceDialog({
  resource,
  collections,
  onClose,
}: {
  resource: Resource | null;
  collections: Collection[];
  onClose: () => void;
}) {
  const update = useUpdateResource();
  const [title, setTitle] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [type, setType] = useState<ResourceType>("article");
  const [tags, setTags] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!resource) return;
    setTitle(resource.title);
    setCollectionId(resource.collectionId);
    setType(resource.type);
    setTags(resource.tags.join(", "));
    setNotes(resource.notes ?? "");
  }, [resource]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!resource) return;
    try {
      await update.mutateAsync({
        id: resource.id,
        data: {
          title: title.trim() || resource.title,
          collectionId,
          type,
          tags: parseTags(tags),
          notes: notes.trim() || null,
        },
      });
      toast("Changes saved");
      onClose();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Couldn't save changes"));
    }
  }

  return (
    <Dialog open={resource !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <form onSubmit={save}>
          <DialogHeader>
            <DialogTitle>Edit details</DialogTitle>
            <DialogDescription className="truncate font-mono text-[12px]">
              {resource ? hostname(resource.url) : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-5 flex flex-col gap-4">
            <Field label="Title" htmlFor="edit-title">
              <Input
                id="edit-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={300}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Collection" htmlFor="edit-collection">
                <select
                  id="edit-collection"
                  value={collectionId}
                  onChange={(e) => setCollectionId(e.target.value)}
                  className={cn(inputClass, "h-9 cursor-pointer")}
                >
                  {collections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Type" htmlFor="edit-type">
                <select
                  id="edit-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as ResourceType)}
                  className={cn(inputClass, "h-9 cursor-pointer")}
                >
                  {TYPE_ORDER.map((t) => (
                    <option key={t} value={t}>
                      {TYPE_LABEL[t]}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Tags" htmlFor="edit-tags" hint="Separate with commas">
              <Input
                id="edit-tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="react, hooks, to-read"
              />
            </Field>
            <Field label="Notes" htmlFor="edit-notes">
              <Textarea
                id="edit-notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Why you saved it, what to look at"
                maxLength={5000}
              />
            </Field>
          </div>
          <DialogFooter>
            <Button onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={update.isPending}>
              {update.isPending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
