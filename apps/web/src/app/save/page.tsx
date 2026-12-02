"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Field, Input, inputClass } from "@/components/ui/input";
import { Favicon } from "@/components/dashboard/favicon";
import { useCollections } from "@/hooks/use-collections";
import { useCreateResource, useMetadataPreview } from "@/hooks/use-resources";
import { apiErrorMessage } from "@/lib/api";
import { cn, hostname, isHttpUrl, normalizeUrlInput, parseTags } from "@/lib/utils";

/** Mobile share sheets often put the link inside "text"; pull the first URL out. */
function extractUrl(...values: (string | null)[]): string {
  for (const v of values) {
    if (!v) continue;
    const match = v.match(/https?:\/\/\S+/);
    if (match) return match[0];
    if (isHttpUrl(normalizeUrlInput(v))) return normalizeUrlInput(v);
  }
  return "";
}

function SaveInner() {
  const params = useSearchParams();
  const router = useRouter();
  const url = extractUrl(params.get("url"), params.get("text"), params.get("title"));
  const valid = isHttpUrl(url);
  const collections = useCollections();
  const preview = useMetadataPreview(valid ? url : null);
  const create = useCreateResource();
  const [collectionId, setCollectionId] = useState("");
  const [tags, setTags] = useState("");
  const [result, setResult] = useState<"saved" | "duplicate" | null>(null);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const { duplicate } = await create.mutateAsync({
        url,
        ...(collectionId && { collectionId }),
        ...(tags.trim() && { tags: parseTags(tags) }),
      });
      setResult(duplicate ? "duplicate" : "saved");
      setTimeout(() => router.replace("/dashboard"), 1200);
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't save. Try again"));
    }
  }

  return (
    <div className="bg-bg flex min-h-dvh flex-col">
      <header className="flex h-16 items-center px-6">
        <Link href="/dashboard">
          <Logo />
        </Link>
      </header>
      <main className="flex flex-1 items-start justify-center px-6 pb-16 pt-8 sm:items-center sm:pt-0">
        <div className="animate-rise border-line bg-surface shadow-float w-full max-w-md rounded-2xl border p-6">
          {result ? (
            <div className="flex flex-col items-center py-8 text-center">
              <span className="bg-accent-soft text-accent flex h-10 w-10 items-center justify-center rounded-full">
                <Check size={18} strokeWidth={1.5} />
              </span>
              <p className="text-fg mt-4 text-[16px] font-medium">
                {result === "saved" ? "Saved to your library" : "Already in your library"}
              </p>
              <p className="text-fg-3 mt-1 text-[13px]">Opening your library</p>
            </div>
          ) : (
            <form onSubmit={save} className="flex flex-col gap-5">
              <h1 className="text-fg text-[17px] font-medium">Save a link</h1>

              <div className="border-line bg-raised flex items-start gap-3 rounded-xl border p-3">
                <Favicon
                  src={preview.data?.favicon ?? null}
                  url={url || "https://x.y"}
                  size={20}
                  className="mt-0.5"
                />
                <div className="min-w-0">
                  <p className="text-fg line-clamp-2 text-[14px] font-medium leading-5">
                    {!valid
                      ? "No link found"
                      : preview.isFetching
                        ? "Reading page…"
                        : (preview.data?.title ?? hostname(url))}
                  </p>
                  <p className="text-fg-3 truncate font-mono text-[12px]">
                    {valid ? url : "Share a page to Sanchay to save it here"}
                  </p>
                </div>
              </div>

              <Field label="Collection" htmlFor="save-collection">
                <select
                  id="save-collection"
                  value={collectionId}
                  onChange={(e) => setCollectionId(e.target.value)}
                  className={cn(inputClass, "h-10 cursor-pointer")}
                >
                  <option value="">Unsorted</option>
                  {collections.data
                    ?.filter((c) => c.name !== "Unsorted")
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </Field>

              <Field label="Tags" htmlFor="save-tags" hint="Optional, separate with commas">
                <Input
                  id="save-tags"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="h-10"
                />
              </Field>

              {error && <p className="text-danger text-[13px]">{error}</p>}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={!valid || create.isPending}
              >
                {create.isPending && <Loader2 size={16} className="animate-spin" />}
                Save
              </Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

export default function SavePage() {
  return (
    <Suspense>
      <SaveInner />
    </Suspense>
  );
}
