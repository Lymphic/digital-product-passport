import {
  BookOpenText,
  Cpu,
  FileText,
  Fingerprint,
  GitBranch,
  Scale,
  Server,
  type LucideIcon,
} from "lucide-react";

export const SECTION_ICONS: Record<string, LucideIcon> = {
  identification: Fingerprint,
  technical: Cpu,
  operations: Server,
  legal: Scale,
  documentation: BookOpenText,
  development: GitBranch,
};

export function getSectionIcon(sectionId: string): LucideIcon {
  return SECTION_ICONS[sectionId] ?? FileText;
}
