export type DataMode = "demo" | "api";

export type PassportStatus = "ready" | "attention" | "draft";

export type SourceType =
  | "repo"
  | "file"
  | "sbom"
  | "scanner"
  | "docs"
  | "ci"
  | "ai"
  | "manual"
  | "registry"
  | "other";

export interface SourceRef {
  label: string;
  type: SourceType;
  path?: string;
  url?: string;
  commit?: string;
  date?: string;
}

export interface PassportField {
  id: string;
  label: string;
  value: string;
  hint?: string;
  href?: string;
  source?: SourceRef;
  aiGenerated: boolean;
  verified: boolean;
}

export interface PassportSection {
  id: string;
  number: string;
  title: string;
  summary: string;
  completeness: number;
  fields: PassportField[];
  accent: string;
}

export interface PassportProduct {
  name: string;
  tagline: string;
  version: string;
  build: string;
  status: PassportStatus;
  statusLabel: string;
  owner: string;
  license: string;
  repositoryUrl: string;
  branch: string;
  commit: string;
  environment: string;
  updatedAt?: string;
}

export interface PassportOverview {
  completeness: number;
  sectionsTotal: number;
  sectionsFilled: number;
  fieldsTotal: number;
  fieldsFilled: number;
  fieldsAi: number;
  fieldsNeedsReview: number;
  sourcesCount: number;
}

export interface PassportAiSummary {
  preview: string;
  highlights: string[];
  generatedAt?: string;
}

export interface Passport {
  id: string;
  schemaVersion: string;
  product: PassportProduct;
  sections: PassportSection[];
  overview: PassportOverview;
  ai: PassportAiSummary;
  generatedAt?: string;
}

export type AiBlockType = "heading" | "paragraph" | "list" | "callout";

export interface AiBlock {
  type: AiBlockType;
  text?: string;
  items?: string[];
}

export interface AiConclusion {
  title: string;
  generatedAt?: string;
  model?: string;
  blocks: AiBlock[];
  sources: SourceRef[];
}

export interface NormalizeOptions {
  repositoryUrl?: string;
  preferRepositoryUrl?: boolean;
}

export interface GitHubRepository {
  owner: string;
  repo: string;
  repositoryUrl: string;
  branch?: string;
}

export type GitHubUrlResult =
  | { ok: true; repository: GitHubRepository }
  | { ok: false; error: string };
