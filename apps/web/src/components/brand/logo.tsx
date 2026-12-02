import { cn } from "@/lib/utils";

/** Three stacked index cards; the newest one carries the accent. */
export function LogoMark({
  size = 20,
  className,
}: {
  size?: number | undefined;
  className?: string | undefined;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" className={className} aria-hidden="true">
      <rect x="3" y="3.5" width="14" height="3" rx="1.5" fill="currentColor" opacity=".35" />
      <rect x="3" y="8.5" width="14" height="3" rx="1.5" fill="currentColor" opacity=".65" />
      <rect x="3" y="13.5" width="14" height="3" rx="1.5" fill="var(--accent)" />
    </svg>
  );
}

export function Logo({ className }: { className?: string | undefined }) {
  return (
    <span className={cn("text-fg inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="text-[16px] font-semibold tracking-[-0.01em]">Sanchay</span>
    </span>
  );
}
