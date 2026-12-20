import {
  BookOpenText,
  Boxes,
  FileCode2,
  GitBranch,
  Landmark,
  Link2,
  ShieldCheck,
  Sparkles,
  UserRound,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import { SOURCE_TYPE_LABELS } from "@/lib/format";
import type { SourceRef, SourceType } from "@/lib/types";

const SOURCE_ICONS: Record<SourceType, LucideIcon> = {
  repo: GitBranch,
  file: FileCode2,
  sbom: Boxes,
  scanner: ShieldCheck,
  docs: BookOpenText,
  ci: Workflow,
  ai: Sparkles,
  manual: UserRound,
  registry: Landmark,
  other: Link2,
};

interface SourceBadgeProps {
  source: SourceRef;
  compact?: boolean;
}

export function SourceBadge({ source, compact = false }: SourceBadgeProps) {
  const Icon = SOURCE_ICONS[source.type] ?? Link2;
  const titleParts = [SOURCE_TYPE_LABELS[source.type]];

  if (source.path && source.path !== source.label) {
    titleParts.push(source.path);
  }

  if (source.commit) {
    titleParts.push(`коммит ${source.commit}`);
  }

  if (source.date) {
    titleParts.push(source.date);
  }

  return (
    <span className={`source-badge source-badge--${source.type}`} title={titleParts.join(", ")}>
      <Icon aria-hidden="true" size={compact ? 11 : 12} strokeWidth={1.8} />
      <span>{source.label}</span>
    </span>
  );
}
