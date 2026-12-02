import { FileText, FolderGit2, Link2, Newspaper, PlayCircle, type LucideProps } from "lucide-react";
import type { ResourceType } from "@sanchay/types";

const ICONS: Record<ResourceType, React.ComponentType<LucideProps>> = {
  github: FolderGit2,
  video: PlayCircle,
  pdf: FileText,
  article: Newspaper,
  other: Link2,
};

export function TypeIcon({ type, size = 16, ...props }: { type: ResourceType } & LucideProps) {
  const Icon = ICONS[type] ?? Link2;
  return <Icon size={size} strokeWidth={1.5} {...props} />;
}
