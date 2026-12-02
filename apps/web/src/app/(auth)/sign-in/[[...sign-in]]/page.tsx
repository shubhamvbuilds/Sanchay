"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { getProviders, signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
      <path
        d="M23.49 12.275c0-.785-.075-1.545-.19-2.275H12v4.51h6.47a5.53 5.53 0 0 1-2.39 3.59l3.865 3c2.255-2.09 3.545-5.18 3.545-8.825Z"
        fill="#4285F4"
      />
      <path
        d="M12 24c3.24 0 5.965-1.065 7.945-2.905l-3.865-3c-1.075.725-2.46 1.15-4.08 1.15-3.13 0-5.785-2.11-6.735-4.955L1.275 17.385C3.255 21.31 7.31 24 12 24Z"
        fill="#34A853"
      />
      <path
        d="M5.265 14.295A7.16 7.16 0 0 1 4.885 12c0-.8.135-1.57.38-2.295L1.275 6.61A11.94 11.94 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l3.985-3.095Z"
        fill="#FBBC05"
      />
      <path
        d="M12 4.75c1.77 0 3.355.61 4.605 1.8l3.425-3.425C17.95 1.19 15.235 0 12 0 7.31 0 3.255 2.69 1.28 6.61l3.99 3.095C6.215 6.86 8.87 4.75 12 4.75Z"
        fill="#EA4335"
      />
    </svg>
  );
}

function SignIn() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") ?? "/dashboard";
  const authError = params.get("error");
  const { status } = useSession();
  const [providers, setProviders] = useState<Record<string, unknown> | null>(null);
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState<"google" | "dev" | null>(null);
  const [error, setError] = useState(authError ? "Sign-in failed. Try again" : "");

  useEffect(() => {
    getProviders().then((p) => setProviders(p ?? {}));
  }, []);

  useEffect(() => {
    if (status === "authenticated") router.replace(callbackUrl as "/dashboard");
  }, [status, router, callbackUrl]);

  const hasGoogle = Boolean(providers?.["google"]);
  const hasDev = Boolean(providers?.["credentials"]);

  async function devLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setPending("dev");
    setError("");
    const res = await signIn("credentials", {
      email,
      password: "dev",
      redirect: false,
      callbackUrl,
    });
    if (res?.ok) router.push(callbackUrl as "/dashboard");
    else {
      setError("Sign-in failed. Try again");
      setPending(null);
    }
  }

  return (
    <div className="bg-bg flex min-h-dvh flex-col">
      <header className="flex h-16 items-center px-6">
        <Link href="/">
          <Logo />
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-6 pb-24">
        <div className="animate-rise w-full max-w-sm">
          <h1 className="text-fg font-serif text-[32px] leading-9 tracking-[-0.01em]">
            Sign in to your library
          </h1>
          <p className="text-fg-2 mt-2 text-[14px] leading-5">
            New here? Signing in creates your account.
          </p>

          <div className="mt-8 flex flex-col gap-4">
            {providers === null && <div className="bg-raised h-12 rounded-[10px]" />}

            {hasGoogle && (
              <Button
                size="lg"
                variant="secondary"
                className="w-full"
                disabled={pending !== null}
                onClick={() => {
                  setPending("google");
                  signIn("google", { callbackUrl });
                }}
              >
                {pending === "google" ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <GoogleIcon />
                )}
                Continue with Google
              </Button>
            )}

            {hasGoogle && hasDev && (
              <div className="text-fg-3 flex items-center gap-3 text-[12px]">
                <span className="bg-line h-px flex-1" /> or <span className="bg-line h-px flex-1" />
              </div>
            )}

            {hasDev && (
              <form onSubmit={devLogin} className="flex flex-col gap-3">
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email"
                  className="h-12 rounded-[10px] text-[15px]"
                />
                <Button
                  type="submit"
                  size="lg"
                  variant="primary"
                  className="w-full"
                  disabled={pending !== null}
                >
                  {pending === "dev" && <Loader2 size={16} className="animate-spin" />}
                  Continue with email
                </Button>
                <p className="text-fg-3 text-[12px] leading-4">
                  Development sign-in: any email works and no password is needed. It is off in
                  production.
                </p>
              </form>
            )}

            {providers !== null && !hasGoogle && !hasDev && (
              <p className="border-line bg-surface text-fg-2 rounded-xl border p-4 text-[14px] leading-5">
                No sign-in method is configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET for
                the web app.
              </p>
            )}

            {error && <p className="text-danger text-[13px]">{error}</p>}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignIn />
    </Suspense>
  );
}
