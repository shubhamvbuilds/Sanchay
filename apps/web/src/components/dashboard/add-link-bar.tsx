"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useCreateResource, useMetadataPreview } from "@/hooks/use-resources";
import { apiErrorMessage } from "@/lib/api";
import { cn, hostname, isHttpUrl, normalizeUrlInput } from "@/lib/utils";
import { Favicon } from "./favicon";
import type { Collection } from "@sanchay/types";

export interface AddLinkBarHandle {
  focus: () => void;
  fill: (url: string) => void;
}

interface AddLinkBarProps {
  collections: Collection[];
  collectionId: string | null;
  onSaved?: (() => void) | undefined;
}

export const AddLinkBar = forwardRef<AddLinkBarHandle, AddLinkBarProps>(function AddLinkBar(
  { collections, collectionId, onSaved },
  ref,
) {
  const [value, setValue] = useState("");
  const [debounced, setDebounced] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const create = useCreateResource();

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
    fill: (url: string) => {
      setValue(url);
      inputRef.current?.focus();
    },
  }));

  const normalized = normalizeUrlInput(value);
  const valid = isHttpUrl(normalized);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(valid ? normalized : null), 350);
    return () => clearTimeout(t);
  }, [normalized, valid]);

  const preview = useMetadataPreview(debounced);
  const target = collections.find((c) => c.id === collectionId);

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!valid || create.isPending) return;
    try {
      const { resource, duplicate } = await create.mutateAsync({
        url: normalized,
        collectionId: collectionId ?? undefined,
      });
      setValue("");
      setDebounced(null);
      if (duplicate) {
        toast("Already in your library", { description: resource.title });
      } else {
        toast.success(`Saved to ${target?.name ?? "Unsorted"}`, {
          description: preview.data?.title ?? hostname(normalized),
        });
        onSaved?.();
      }
    } catch (err) {
      toast.error(apiErrorMessage(err, "Couldn't save that link"));
    }
  }

  const showPreview = valid && debounced === normalized;

  return (
    <form
      onSubmit={submit}
      className={cn(
        "bg-surface group flex items-center gap-3 rounded-xl border py-2 pl-4 pr-2 shadow-sm transition-[border-color,box-shadow] duration-150",
        "border-line-strong focus-within:border-fg-3 focus-within:ring-line focus-within:ring-4",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            if (!value && isHttpUrl(normalizeUrlInput(text))) {
              e.preventDefault();
              setValue(text.trim());
            }
          }}
          placeholder="Paste a link to save it"
          aria-label="Link to save"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          className="text-fg placeholder:text-fg-3 h-8 w-full bg-transparent text-[15px] outline-none"
        />
        <div className="text-fg-3 flex h-5 items-center gap-1.5 text-[12px]">
          {showPreview && preview.isFetching && (
            <>
              <Loader2 size={12} strokeWidth={1.5} className="animate-spin" />
              <span>Reading {hostname(normalized)}</span>
            </>
          )}
          {showPreview && !preview.isFetching && preview.data && (
            <>
              <Favicon src={preview.data.favicon} url={normalized} size={12} />
              <span className="text-fg-2 truncate">{preview.data.title}</span>
            </>
          )}
          {!showPreview && (
            <span className="truncate">
              {value && !valid
                ? "That doesn't look like a link yet"
                : `Saves to ${target?.name ?? "Unsorted"}`}
            </span>
          )}
        </div>
      </div>
      <button
        type="submit"
        disabled={!valid || create.isPending}
        aria-label="Save link"
        className="bg-fg text-bg hover:bg-fg/85 flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-4 text-[14px] font-medium transition-[background-color,opacity,transform] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-30"
      >
        {create.isPending ? (
          <Loader2 size={16} strokeWidth={1.5} className="animate-spin" />
        ) : (
          <ArrowUp size={16} strokeWidth={1.5} />
        )}
        <span className="max-sm:hidden">Save</span>
      </button>
    </form>
  );
});
