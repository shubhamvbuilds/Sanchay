import {
  FileText,
  FolderGit2,
  Inbox,
  Library,
  Folder,
  Newspaper,
  PlayCircle,
  Search,
} from "lucide-react";
import { LogoMark } from "@/components/brand/logo";

const ic = { size: 12, strokeWidth: 1.5 } as const;

/** A static, code-drawn view of the dashboard: four saved links, each with its own preview. */
export function LibraryPreview() {
  return (
    <div
      className="border-line bg-surface shadow-float overflow-hidden rounded-2xl border"
      aria-hidden="true"
    >
      <div className="border-line flex h-9 items-center gap-1.5 border-b px-3">
        <span className="bg-line-strong h-2.5 w-2.5 rounded-full" />
        <span className="bg-line-strong h-2.5 w-2.5 rounded-full" />
        <span className="bg-line-strong h-2.5 w-2.5 rounded-full" />
      </div>
      <div className="flex">
        <div className="border-line bg-sidebar hidden w-40 shrink-0 flex-col gap-0.5 border-r p-2 sm:flex">
          <div className="text-fg mb-2 flex items-center gap-1.5 px-1.5 py-1 text-[12px] font-semibold">
            <LogoMark size={14} /> Sanchay
          </div>
          {[
            [Library, "All links", "42", true],
            [Inbox, "Unsorted", "6", false],
          ].map(([Icon, label, n, active]) => {
            const I = Icon as typeof Library;
            return (
              <div
                key={label as string}
                className={`flex h-6 items-center gap-1.5 rounded-md px-1.5 text-[11px] ${active ? "bg-surface text-fg ring-line ring-1" : "text-fg-2"}`}
              >
                <I {...ic} className="text-fg-3" />
                <span className="flex-1">{label as string}</span>
                <span className="text-fg-3 font-mono">{n as string}</span>
              </div>
            );
          })}
          <div className="text-fg-3 mb-1 mt-3 px-1.5 text-[11px]">Collections</div>
          {[
            ["Frontend", "14"],
            ["Papers", "9"],
            ["Talks", "8"],
            ["Side project", "5"],
          ].map(([label, n]) => (
            <div
              key={label}
              className="text-fg-2 flex h-6 items-center gap-1.5 rounded-md px-1.5 text-[11px]"
            >
              <Folder {...ic} className="text-fg-3" />
              <span className="flex-1">{label}</span>
              <span className="text-fg-3 font-mono">{n}</span>
            </div>
          ))}
        </div>

        <div className="min-w-0 flex-1 p-4">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-fg font-serif text-[20px] leading-6">All links</div>
              <div className="text-fg-3 font-mono text-[11px]">42 links</div>
            </div>
            <div className="border-line text-fg-3 flex h-7 w-36 items-center gap-1.5 rounded-md border px-2 text-[11px]">
              <Search {...ic} /> Search
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            {/* Repo: a code page */}
            <PreviewCard
              title="vercel/next.js — The React Framework"
              line={["Repo", "github.com"]}
              icon={<FolderGit2 {...ic} />}
            >
              <div className="flex h-full flex-col justify-center gap-1.5 bg-[#0d1117] px-4 font-mono text-[9px] leading-3">
                <span className="text-[#ff7b72]">
                  export default <span className="text-[#d2a8ff]">function</span>{" "}
                  <span className="text-[#79c0ff]">Page</span>() {"{"}
                </span>
                <span className="pl-3 text-[#c9d1d9]">
                  return &lt;<span className="text-[#7ee787]">main</span>&gt;Hello&lt;/
                  <span className="text-[#7ee787]">main</span>&gt;
                </span>
                <span className="text-[#c9d1d9]">{"}"}</span>
              </div>
            </PreviewCard>

            {/* Paper: a printed page */}
            <PreviewCard
              title="Attention Is All You Need"
              line={["PDF", "arxiv.org"]}
              icon={<FileText {...ic} />}
            >
              <div className="flex h-full items-end justify-center bg-[#e9e4da] pt-3">
                <div className="flex h-full w-3/5 flex-col gap-1 rounded-t-sm bg-[#fbf9f4] px-3 pt-3 shadow-[0_0_0_1px_rgba(0,0,0,0.06)]">
                  <span className="text-center font-serif text-[9px] leading-3 text-[#2b2620]">
                    Attention Is All You Need
                  </span>
                  <span className="mx-auto h-[3px] w-1/2 rounded bg-[#d8d1c4]" />
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span
                      key={i}
                      className="h-[3px] rounded bg-[#e6e0d4]"
                      style={{ width: `${92 - i * 7}%` }}
                    />
                  ))}
                </div>
              </div>
            </PreviewCard>

            {/* Talk: a video still */}
            <PreviewCard
              title="Designing calm software"
              line={["Video", "youtube.com"]}
              icon={<PlayCircle {...ic} />}
            >
              <div className="relative flex h-full items-center justify-center bg-[#1f2a24]">
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[#2c3b33]" />
                <div className="absolute bottom-[22%] left-[18%] h-[46%] w-[22%] rounded-t-full bg-[#14532d]" />
                <div className="absolute bottom-[22%] right-[20%] h-[30%] w-[30%] rounded-sm bg-[#e8dcc4]/90" />
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/90">
                  <span className="ml-0.5 border-y-[6px] border-l-[9px] border-y-transparent border-l-[#1f2a24]" />
                </div>
              </div>
            </PreviewCard>

            {/* Article: an essay header */}
            <PreviewCard
              title="The case for slow reading"
              line={["Article", "aeon.co"]}
              icon={<Newspaper {...ic} />}
            >
              <div className="flex h-full flex-col justify-center gap-1.5 bg-[#f3efe6] px-4">
                <span className="font-serif text-[15px] leading-4 text-[#2b2620]">
                  On reading slowly
                </span>
                <span className="h-[3px] w-4/5 rounded bg-[#ddd5c6]" />
                <span className="h-[3px] w-3/5 rounded bg-[#ddd5c6]" />
              </div>
            </PreviewCard>
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewCard({
  title,
  line,
  icon,
  children,
}: {
  title: string;
  line: [string, string];
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="border-line bg-surface overflow-hidden rounded-xl border">
      <div className="border-line aspect-[1.91/1] overflow-hidden border-b">{children}</div>
      <div className="flex flex-col gap-1.5 p-2.5">
        <div className="text-fg truncate text-[11px] font-medium leading-4">{title}</div>
        <div className="text-fg-3 flex items-center gap-1 font-mono text-[10px]">
          {icon}
          {line[0]} · {line[1]}
        </div>
      </div>
    </div>
  );
}
