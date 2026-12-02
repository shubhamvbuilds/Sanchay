"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { ArrowLeft, Check, Copy, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useApiKeys, useCreateApiKey, useDeleteApiKey } from "@/hooks/use-api-keys";
import { useCurrentUser, useDeleteAccount, useUpdateUser } from "@/hooks/use-current-user";
import { apiErrorMessage } from "@/lib/api";
import { shortDate } from "@/lib/utils";
import type { ApiKey } from "@sanchay/types";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-line grid gap-4 border-t py-8 md:grid-cols-[240px_1fr] md:gap-8">
      <div>
        <h2 className="text-fg text-[15px] font-medium">{title}</h2>
        {description && <p className="text-fg-2 mt-1 text-[13px] leading-5">{description}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default function SettingsPage() {
  const { data: session } = useSession();
  const user = useCurrentUser();
  const updateUser = useUpdateUser();
  const deleteAccount = useDeleteAccount();
  const keys = useApiKeys();
  const createKey = useCreateApiKey();
  const deleteKey = useDeleteApiKey();

  const [name, setName] = useState("");
  const [label, setLabel] = useState("");
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (user.data) setName(user.data.name ?? session?.user?.name ?? "");
  }, [user.data, session?.user?.name]);

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await updateUser.mutateAsync({ name: name.trim() });
      toast("Name updated");
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  }

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await createKey.mutateAsync(label.trim() || "Chrome extension");
      setNewKey(res.key);
      setLabel("");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Couldn't create a key"));
    }
  }

  async function copy() {
    if (!newKey) return;
    await navigator.clipboard.writeText(newKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function revoke() {
    if (!revoking) return;
    try {
      await deleteKey.mutateAsync(revoking.id);
      toast(`Revoked ${revoking.label}`);
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setRevoking(null);
    }
  }

  async function removeAccount() {
    try {
      await deleteAccount.mutateAsync();
      await signOut({ callbackUrl: "/" });
    } catch (err) {
      toast.error(apiErrorMessage(err, "Couldn't delete the account"));
      setConfirmDelete(false);
    }
  }

  return (
    <div className="bg-bg min-h-dvh">
      <header className="border-line bg-bg border-b">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-6">
          <Link
            href="/dashboard"
            className="text-fg-2 hover:text-fg flex items-center gap-2 text-[14px] transition-colors"
          >
            <ArrowLeft size={16} strokeWidth={1.5} />
            Library
          </Link>
          <Logo />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-fg mb-8 font-serif text-[32px] leading-9 tracking-[-0.01em]">
          Settings
        </h1>

        <Section title="Profile" description="How you appear in Sanchay">
          <form onSubmit={saveName} className="flex max-w-md flex-col gap-4">
            <Field label="Name" htmlFor="name">
              <div className="flex gap-2">
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                />
                <Button
                  type="submit"
                  disabled={updateUser.isPending || !name.trim() || name === user.data?.name}
                >
                  Save
                </Button>
              </div>
            </Field>
            <Field label="Email">
              <p className="text-fg-2 font-mono text-[13px]">
                {user.data?.email ?? session?.user?.email}
              </p>
            </Field>
          </form>
        </Section>

        <Section title="Appearance">
          <ThemeToggle />
        </Section>

        <Section
          title="API keys"
          description="Connect the Chrome extension or your own scripts. A key is shown once, so copy it somewhere safe"
        >
          <form onSubmit={generate} className="flex max-w-md gap-2">
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Label, like Chrome extension"
              aria-label="Key label"
              maxLength={50}
            />
            <Button type="submit" variant="primary" disabled={createKey.isPending}>
              {createKey.isPending && <Loader2 size={14} className="animate-spin" />}
              Create key
            </Button>
          </form>

          {newKey && (
            <div className="border-accent/30 bg-accent-soft mt-4 max-w-xl rounded-xl border p-4">
              <p className="text-fg text-[13px] font-medium">
                Copy this key now. You won&apos;t see it again
              </p>
              <div className="mt-3 flex items-center gap-2">
                <code className="border-line bg-surface text-fg min-w-0 flex-1 truncate rounded-lg border px-3 py-2 font-mono text-[12px]">
                  {newKey}
                </code>
                <Button onClick={copy} size="md">
                  {copied ? (
                    <Check size={14} strokeWidth={1.5} />
                  ) : (
                    <Copy size={14} strokeWidth={1.5} />
                  )}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
              <button
                onClick={() => setNewKey(null)}
                className="text-fg-2 hover:text-fg mt-3 cursor-pointer text-[13px]"
              >
                Done
              </button>
            </div>
          )}

          <div className="border-line bg-surface mt-6 max-w-xl overflow-hidden rounded-xl border">
            {keys.isLoading ? (
              <div className="h-14" />
            ) : keys.data?.length ? (
              <ul className="divide-line divide-y">
                {keys.data.map((k) => (
                  <li key={k.id} className="flex h-14 items-center gap-3 px-4">
                    <KeyRound size={16} strokeWidth={1.5} className="text-fg-3" />
                    <div className="min-w-0 flex-1">
                      <p className="text-fg truncate text-[14px]">{k.label}</p>
                      <p className="text-fg-3 font-mono text-[12px]">
                        Created {shortDate(k.createdAt)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setRevoking(k)}
                      className="hover:text-danger"
                    >
                      Revoke
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-fg-3 px-4 py-4 text-[14px]">No keys yet</p>
            )}
          </div>
        </Section>

        <Section title="Chrome extension" description="Save the page you're on with one click">
          <ol className="text-fg-2 marker:text-fg-3 flex max-w-xl list-decimal flex-col gap-2 pl-5 text-[14px] leading-[22px] marker:font-mono">
            <li>
              Build it with{" "}
              <code className="bg-raised text-fg rounded px-1.5 py-0.5 font-mono text-[12px]">
                pnpm --filter @sanchay/extension build
              </code>
            </li>
            <li>
              Open{" "}
              <code className="bg-raised text-fg rounded px-1.5 py-0.5 font-mono text-[12px]">
                chrome://extensions
              </code>
              , turn on Developer mode and load{" "}
              <code className="bg-raised text-fg rounded px-1.5 py-0.5 font-mono text-[12px]">
                apps/extension/dist
              </code>
            </li>
            <li>Create a key above and paste it into the extension</li>
          </ol>
        </Section>

        <Section
          title="Delete account"
          description="Removes your account, collections, links and keys for good"
        >
          <Button
            variant="secondary"
            className="text-danger"
            onClick={() => setConfirmDelete(true)}
          >
            Delete account
          </Button>
        </Section>
      </main>

      <ConfirmDialog
        open={revoking !== null}
        onOpenChange={(o) => !o && setRevoking(null)}
        title={`Revoke ${revoking?.label ?? "key"}?`}
        description="Anything using this key stops working right away."
        confirmLabel="Revoke key"
        isPending={deleteKey.isPending}
        onConfirm={revoke}
      />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete your account?"
        description="Every collection, link and API key is deleted. This can't be undone."
        confirmLabel="Delete everything"
        isPending={deleteAccount.isPending}
        onConfirm={removeAccount}
      />
    </div>
  );
}
