"use client";

import Link from "next/link";
import type { Route } from "next";
import { useSession } from "next-auth/react";
import { ArrowRight, FolderTree, Search, Share2 } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { LibraryPreview } from "@/components/marketing/library-preview";

const features = [
  {
    Icon: FolderTree,
    title: "Collections",
    body: "Group links by topic or project. New links land in Unsorted until you file them.",
  },
  {
    Icon: Search,
    title: "Search that finds it",
    body: "Type part of a title, a site, a tag or a note. Filter by repo, video, article or PDF.",
  },
  {
    Icon: Share2,
    title: "Save from anywhere",
    body: "Paste into the app, use the Chrome extension, or share from your phone. Titles and previews fill in on their own.",
  },
];

export default function HomePage() {
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const cta = (signedIn ? "/dashboard" : "/sign-in") as Route;
  const signInHref = "/sign-in" as Route;

  return (
    <div className="bg-bg flex min-h-dvh flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Logo />
        <nav className="flex items-center gap-1">
          {status !== "loading" &&
            (signedIn ? (
              <Link
                href="/dashboard"
                className="bg-fg text-bg hover:bg-fg/85 flex h-9 items-center gap-1.5 rounded-lg px-4 text-[14px] font-medium transition-colors"
              >
                Open library <ArrowRight size={14} strokeWidth={1.5} />
              </Link>
            ) : (
              <>
                <Link
                  href={signInHref}
                  className="text-fg-2 hover:text-fg flex h-9 items-center rounded-lg px-3 text-[14px] transition-colors"
                >
                  Log in
                </Link>
                <Link
                  href={signInHref}
                  className="bg-fg text-bg hover:bg-fg/85 flex h-9 items-center rounded-lg px-4 text-[14px] font-medium transition-colors"
                >
                  Get started
                </Link>
              </>
            ))}
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pt-20">
          <div className="animate-rise">
            <h1 className="text-fg font-serif text-[44px] font-normal leading-[1.04] tracking-[-0.02em] sm:text-[64px] sm:tracking-[-0.03em]">
              A library for the links you mean to come back to
            </h1>
            <p className="text-fg-2 mt-6 max-w-[34rem] text-[18px] leading-7">
              Save repos, videos, articles and PDFs in one place. Sort them into collections and
              find any of them in seconds.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={cta}
                className="bg-fg text-bg hover:bg-fg/85 flex h-12 items-center gap-2 rounded-[10px] px-5 text-[15px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.98]"
              >
                {signedIn ? "Open your library" : "Start your library"}
                <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
              <span className="text-fg-3 text-[14px]">Sign in with Google to start</span>
            </div>
          </div>
          <div className="animate-rise [animation-delay:80ms]">
            <LibraryPreview />
          </div>
        </section>

        <section className="border-line border-t">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:grid-cols-3">
            {features.map(({ Icon, title, body }) => (
              <div key={title} className="flex flex-col gap-2">
                <Icon size={18} strokeWidth={1.5} className="text-fg-3" />
                <h2 className="text-fg mt-1 text-[16px] font-medium">{title}</h2>
                <p className="text-fg-2 text-[14px] leading-[22px]">{body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-line border-t">
        <div className="text-fg-3 mx-auto flex h-14 max-w-6xl items-center justify-between px-6 text-[13px]">
          <span>Sanchay means collection. Built for people who save too many links</span>
          <span className="font-mono max-sm:hidden">2026</span>
        </div>
      </footer>
    </div>
  );
}
