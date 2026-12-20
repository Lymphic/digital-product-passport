import { clampPercent, humanizeKey, safeHttpUrl, SOURCE_TYPE_LABELS, slugifyFilename } from "@/lib/format";
import { CANONICAL_SECTIONS } from "@/lib/sections";
import type {
  AiBlock,
  AiConclusion,
  NormalizeOptions,
  Passport,
  PassportAiSummary,
  PassportField,
  PassportProduct,
  PassportSection,
  PassportStatus,
  SourceRef,
  SourceType,
} from "@/lib/types";

type UnknownRecord = Record<string, unknown>;

const SOURCE_TYPES: SourceType[] = [
  "repo",
  "file",
  "sbom",
  "scanner",
  "docs",
  "ci",
  "ai",
  "manual",
  "registry",
  "other",
];

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function firstDefined(record: UnknownRecord, keys: string[]): unknown {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) {
      return record[key];
    }
  }

  return undefined;
}

function asString(value: unknown): string | undefined {
  if (typeof value === "string") {
    const trimmed = value.trim();

    return trimmed || undefined;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  return undefined;
}

function asBoolean(value: unknown): boolean | undefined {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    return value !== 0;
  }

  if (typeof value === "string") {
    const normalized = value.toLowerCase().trim();

    if (["true", "1", "yes", "да"].includes(normalized)) {
      return true;
    }

    if (["false", "0", "no", "нет"].includes(normalized)) {
      return false;
    }
  }

  return undefined;
}

function asNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.replace(/\s/g, "").replace(",", ".").replace(/%/g, "");
    const parsed = Number(normalized);

    return Number.isFinite(parsed) ? parsed : undefined;
  }

  return undefined;
}

function normalizePercent(value: unknown, fallback: number): number {
  const parsed = asNumber(value);

  if (parsed === undefined) {
    return clampPercent(fallback);
  }

  const normalized = parsed > 0 && parsed <= 1 ? parsed * 100 : parsed;

  return clampPercent(normalized);
}

function normalizeDate(value: unknown): string | undefined {
  const text = asString(value);

  if (!text) {
    return undefined;
  }

  const date = new Date(text);

  return Number.isNaN(date.getTime()) ? text : date.toISOString();
}

function unwrapRecord(raw: unknown, keys: string[]): UnknownRecord {
  let current = raw;

  for (let depth = 0; depth < 3; depth += 1) {
    if (!isRecord(current)) {
      return {};
    }

    let next: UnknownRecord | undefined;

    for (const key of keys) {
      if (isRecord(current[key])) {
        next = current[key] as UnknownRecord;
        break;
      }
    }

    if (!next) {
      return current;
    }

    current = next;
  }

  return isRecord(current) ? current : {};
}

function normalizeKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^a-zа-я0-9]+/g, " ")
    .trim();
}

function detectSourceType(value: string): SourceType {
  const text = value.toLowerCase().replace(/ё/g, "е");

  if (/(^|[^a-z])(ai|llm)([^a-z]|$)|нейросет|искусственн|сгенерирован/.test(text)) {
    return "ai";
  }

  if (/sbom|cyclonedx|spdx|syft|grype/.test(text)) {
    return "sbom";
  }

  if (/ci\/cd|pipeline|пайплайн|gitlab-ci|github actions|workflow|конвейер/.test(text)) {
    return "ci";
  }

  if (/scanner|сканер|sast|sca|уязвим|security|безопасн|snyk|dependency-track|trivy|appscreen|pt application/.test(text)) {
    return "scanner";
  }

  if (/репозитор|github|gitlab|(^|[\s/_.-])(git|repo)([\s/_.-]|$)/.test(text)) {
    return "repo";
  }

  if (/readme|руководств|документац|docs|adr|changelog|спецификац|guide/.test(text)) {
    return "docs";
  }

  if (/registry|реестр/.test(text)) {
    return "registry";
  }

  if (/manual|вручную|эксперт|опрос/.test(text)) {
    return "manual";
  }

  if (/\.(md|ya?ml|json|ts|tsx|js|py|toml|xml|txt|info)$|файл|dockerfile|config|конфиг|исходн/.test(text)) {
    return "file";
  }

  return "other";
}

function normalizeSource(value: unknown): SourceRef | undefined {
  if (typeof value === "string") {
    const label = value.trim();

    if (!label) {
      return undefined;
    }

    return {
      label,
      type: detectSourceType(label),
      url: safeHttpUrl(label),
    };
  }

  if (!isRecord(value)) {
    return undefined;
  }

  const explicitType = asString(firstDefined(value, ["type", "kind", "category"]));
  const label =
    asString(firstDefined(value, ["label", "name", "title", "file", "path"])) ??
    asString(firstDefined(value, ["url"]));
  const lowerType = explicitType?.toLowerCase() as SourceType | undefined;
  const type =
    lowerType && SOURCE_TYPES.includes(lowerType)
      ? lowerType
      : detectSourceType([explicitType, label].filter(Boolean).join(" "));

  return {
    label: label ?? SOURCE_TYPE_LABELS[type],
    type,
    path: asString(firstDefined(value, ["path", "file"])),
    url: safeHttpUrl(asString(firstDefined(value, ["url", "href", "link"]))),
    commit: asString(firstDefined(value, ["commit", "sha", "revision"])),
    date: normalizeDate(firstDefined(value, ["date", "updatedAt", "createdAt"])),
  };
}

function formatFieldValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => formatFieldValue(item))
      .filter(Boolean)
      .join(", ");
  }

  if (isRecord(value)) {
    const entries = Object.entries(value).filter(
      ([, nested]) => nested !== null && nested !== undefined && nested !== "",
    );

    if (entries.length === 0) {
      return "";
    }

    if (entries.length === 1) {
      const [key, nested] = entries[0];
      const formatted = formatFieldValue(nested);
      const simpleKeys = ["label", "name", "title", "text", "value", "content"];

      if (!formatted) {
        return "";
      }

      return simpleKeys.includes(key) ? formatted : `${humanizeKey(key)}: ${formatted}`;
    }

    return entries
      .map(([key, nested]) => {
        const formatted = formatFieldValue(nested);

        return formatted ? `${humanizeKey(key)}: ${formatted}` : "";
      })
      .filter(Boolean)
      .join("; ");
  }

  if (typeof value === "boolean") {
    return value ? "Да" : "Нет";
  }

  return asString(value) ?? "";
}

function normalizeVerification(value: unknown): boolean {
  const flag = asBoolean(firstDefined(value as UnknownRecord, ["verified", "humanVerified", "confirmed", "isVerified"]));

  if (flag !== undefined) {
    return flag;
  }

  const status = asString(firstDefined(value as UnknownRecord, ["verificationStatus", "verification"]))?.toLowerCase();

  return Boolean(status && ["verified", "confirmed", "подтверждено", "проверено"].includes(status));
}

function normalizeField(raw: UnknownRecord, index: number): PassportField | null {
  const id = asString(firstDefined(raw, ["id", "key", "code"])) ?? `field-${index + 1}`;
  const label =
    asString(firstDefined(raw, ["label", "title", "name", "field"])) ??
    (asString(firstDefined(raw, ["key", "id"])) ? humanizeKey(asString(firstDefined(raw, ["key", "id"])) ?? id) : undefined);
  const rawValue = firstDefined(raw, ["value", "text", "content", "description", "meaning"]);
  const value = formatFieldValue(rawValue);

  if (!label && !value) {
    return null;
  }

  const source = normalizeSource(firstDefined(raw, ["source", "origin", "provenance", "evidence"]));
  const explicitAi = asBoolean(firstDefined(raw, ["aiGenerated", "generatedByAi", "generated_by_ai", "isAiGenerated"]));
  const hrefCandidate =
    asString(firstDefined(raw, ["href", "link", "url"])) ??
    (/^https?:\/\/\S+$/i.test(value) ? value : undefined);

  return {
    id,
    label: label ?? `Поле ${index + 1}`,
    value,
    hint: asString(firstDefined(raw, ["hint", "note", "comment"])),
    href: safeHttpUrl(hrefCandidate),
    source,
    aiGenerated: explicitAi ?? source?.type === "ai",
    verified: normalizeVerification(raw),
  };
}

function extractRawSections(root: UnknownRecord): UnknownRecord[] {
  const source = firstDefined(root, ["sections", "passportSections", "blocks"]);

  if (Array.isArray(source)) {
    return source.filter(isRecord);
  }

  if (isRecord(source)) {
    return Object.entries(source).flatMap(([key, value]) => {
      if (Array.isArray(value)) {
        return [{ id: key, fields: value }];
      }

      if (isRecord(value)) {
        return [{ ...value, id: asString(value.id) ?? key }];
      }

      return [];
    });
  }

  return [];
}

function extractRawFields(raw: UnknownRecord): UnknownRecord[] {
  const source = firstDefined(raw, ["fields", "attributes", "properties", "items"]);

  if (Array.isArray(source)) {
    return source.flatMap((entry) => {
      if (isRecord(entry)) {
        return [entry];
      }

      const text = asString(entry);

      return text ? [{ label: text, value: "" }] : [];
    });
  }

  if (isRecord(source)) {
    return Object.entries(source).flatMap(([key, value]) => {
      if (isRecord(value)) {
        return [
          {
            ...value,
            id: asString(value.id) ?? key,
            label: asString(value.label) ?? humanizeKey(key),
          },
        ];
      }

      return [{ id: key, label: humanizeKey(key), value }];
    });
  }

  return [];
}

function resolveSectionId(raw: UnknownRecord): string | undefined {
  const candidates = [
    asString(firstDefined(raw, ["id", "key", "slug", "code"])),
    asString(firstDefined(raw, ["title", "name"])),
  ].filter((value): value is string => Boolean(value));

  for (const candidate of candidates) {
    const normalized = normalizeKey(candidate);

    for (const definition of CANONICAL_SECTIONS) {
      const matchesAlias = definition.aliases.some((alias) => normalizeKey(alias) === normalized);
      const matchesTitle = definition.titleHints.some((hint) => normalized.includes(hint));

      if (matchesAlias || matchesTitle) {
        return definition.id;
      }
    }
  }

  return undefined;
}

function fieldsCompleteness(fields: PassportField[]): number {
  if (fields.length === 0) {
    return 0;
  }

  const filled = fields.filter((field) => field.value.trim().length > 0).length;

  return clampPercent((filled / fields.length) * 100);
}

function uniqueFields(fields: PassportField[]): PassportField[] {
  const used = new Map<string, number>();

  return fields.map((field) => {
    const count = (used.get(field.id) ?? 0) + 1;
    used.set(field.id, count);

    return count === 1 ? field : { ...field, id: `${field.id}-${count}` };
  });
}

function normalizeProduct(
  root: UnknownRecord,
  options: NormalizeOptions,
  completeness: number,
  generatedAt: string | undefined,
): PassportProduct {
  const source = isRecord(root.product) ? root.product : root;
  const requestedRepository =
    options.repositoryUrl && options.preferRepositoryUrl ? options.repositoryUrl : undefined;
  const repositoryUrl =
    requestedRepository ??
    asString(
      firstDefined(source, [
        "repositoryUrl",
        "repository",
        "repository_url",
        "repo",
        "repoUrl",
        "githubUrl",
        "github",
      ]),
    ) ??
    options.repositoryUrl ??
    "";
  const explicitStatus = asString(firstDefined(source, ["status", "readinessStatus", "state"]))?.toLowerCase();
  let status: PassportStatus;

  if (explicitStatus && ["ready", "released", "готов", "готов к передаче"].includes(explicitStatus)) {
    status = "ready";
  } else if (explicitStatus && ["attention", "review", "requires-review", "требует доработки"].includes(explicitStatus)) {
    status = "attention";
  } else if (explicitStatus && ["draft", "черновик"].includes(explicitStatus)) {
    status = "draft";
  } else {
    status = completeness >= 85 ? "ready" : completeness >= 60 ? "attention" : "draft";
  }

  const fallbackStatusLabel =
    status === "ready" ? "Готов к передаче" : status === "attention" ? "Требует доработки" : "Черновик";

  return {
    name:
      asString(firstDefined(source, ["name", "productName", "product_name", "title"])) ??
      "Программный продукт",
    tagline:
      asString(firstDefined(source, ["tagline", "description", "subtitle", "summary"])) ??
      "Сведения о программном продукте собраны из подключённых источников.",
    version: asString(firstDefined(source, ["version", "release", "releaseVersion"])) ?? "не указана",
    build: asString(firstDefined(source, ["build", "buildNumber", "build_number"])) ?? "",
    status,
    statusLabel:
      asString(firstDefined(source, ["statusLabel", "status_label", "statusText"])) ?? fallbackStatusLabel,
    owner: asString(firstDefined(source, ["owner", "vendor", "rightsHolder", "rights_holder", "company"])) ?? "не указан",
    license: asString(firstDefined(source, ["license", "licenseName", "license_name"])) ?? "не указана",
    repositoryUrl,
    branch: asString(firstDefined(source, ["branch", "defaultBranch", "ref"])) ?? "",
    commit: asString(firstDefined(source, ["commit", "lastCommit", "commitSha", "sha"])) ?? "",
    environment: asString(firstDefined(source, ["environment", "delivery", "deliveryMode"])) ?? "",
    updatedAt:
      normalizeDate(firstDefined(source, ["updatedAt", "lastUpdated", "updated_at"])) ?? generatedAt,
  };
}

function normalizeAiSummary(root: UnknownRecord): PassportAiSummary {
  const aiRaw = isRecord(root.ai) ? root.ai : {};
  const preview =
    asString(firstDefined(aiRaw, ["preview", "summary", "short", "excerpt", "lead"])) ??
    asString(firstDefined(root, ["aiSummary", "conclusionPreview", "aiPreview", "ai_summary"])) ??
    "";
  const highlightsRaw =
    firstDefined(aiRaw, ["highlights", "keyPoints", "key_points", "findings"]) ??
    firstDefined(root, ["aiHighlights", "highlights"]);
  const highlights = Array.isArray(highlightsRaw)
    ? highlightsRaw
        .map((item) => formatFieldValue(item))
        .filter((item) => item.length > 0)
    : [];

  return {
    preview,
    highlights,
    generatedAt:
      normalizeDate(firstDefined(aiRaw, ["generatedAt", "createdAt", "date"])) ??
      normalizeDate(firstDefined(root, ["aiGeneratedAt", "generatedAt"])),
  };
}

export function normalizePassport(raw: unknown, options: NormalizeOptions = {}): Passport {
  const root = unwrapRecord(raw, ["data", "passport", "result"]);
  const generatedAt =
    normalizeDate(firstDefined(root, ["generatedAt", "generated_at", "createdAt"])) ??
    normalizeDate(firstDefined(isRecord(root.ai) ? root.ai : {}, ["generatedAt", "createdAt"]));
  const rawSections = extractRawSections(root);
  const canonicalRaw = new Map<string, UnknownRecord[]>();
  const extraRaw: UnknownRecord[] = [];

  for (const rawSection of rawSections) {
    const sectionId = resolveSectionId(rawSection);

    if (sectionId) {
      const bucket = canonicalRaw.get(sectionId) ?? [];
      bucket.push(rawSection);
      canonicalRaw.set(sectionId, bucket);
    } else {
      extraRaw.push(rawSection);
    }
  }

  const sections: PassportSection[] = CANONICAL_SECTIONS.map((definition) => {
    const grouped = canonicalRaw.get(definition.id) ?? [];
    const fields = uniqueFields(
      grouped.flatMap((rawSection) =>
        extractRawFields(rawSection)
          .map((field, index) => normalizeField(field, index))
          .filter((field): field is PassportField => field !== null),
      ),
    );
    const first = grouped[0];
    const explicitCompleteness =
      first && first.completeness !== undefined
        ? first.completeness
        : first && first.readiness !== undefined
          ? first.readiness
          : first && first.progress !== undefined
            ? first.progress
            : undefined;
    const summary =
      grouped
        .map((section) => asString(firstDefined(section, ["summary", "description", "subtitle"])))
        .find(Boolean) ?? definition.description;
    const generated = fieldsCompleteness(fields);

    return {
      id: definition.id,
      number: definition.number,
      title: definition.title,
      summary,
      completeness: normalizePercent(explicitCompleteness, generated),
      fields,
      accent: definition.accent,
    };
  });

  extraRaw.forEach((rawSection, index) => {
    const rawId = asString(firstDefined(rawSection, ["id", "key", "slug", "code"])) ?? `section-${index + 7}`;
    const rawTitle = asString(firstDefined(rawSection, ["title", "name"])) ?? humanizeKey(rawId);
    const fields = uniqueFields(
      extractRawFields(rawSection)
        .map((field, fieldIndex) => normalizeField(field, fieldIndex))
        .filter((field): field is PassportField => field !== null),
    );
    const explicitCompleteness = firstDefined(rawSection, ["completeness", "readiness", "progress"]);

    if (fields.length === 0) {
      return;
    }

    sections.push({
      id: rawId,
      number: asString(firstDefined(rawSection, ["number"])) ?? String(index + 7).padStart(2, "0"),
      title: rawTitle,
      summary: asString(firstDefined(rawSection, ["summary", "description", "subtitle"])) ?? "",
      completeness: normalizePercent(explicitCompleteness, fieldsCompleteness(fields)),
      fields,
      accent: "slate",
    });
  });

  const allFields = sections.flatMap((section) => section.fields);
  const fieldsFilled = allFields.filter((field) => field.value.trim().length > 0).length;
  const fieldsAi = allFields.filter((field) => field.aiGenerated).length;
  const fieldsNeedsReview = allFields.filter((field) => field.aiGenerated && !field.verified).length;
  const sourceKeys = new Set(
    allFields
      .filter((field) => field.source)
      .map((field) => `${field.source?.label}|${field.source?.path ?? ""}`),
  );
  const calculatedCompleteness =
    sections.length > 0
      ? sections.reduce((total, section) => total + section.completeness, 0) / sections.length
      : 0;
  const overviewRaw = isRecord(root.overview) ? root.overview : {};
  const completeness = normalizePercent(
    firstDefined(overviewRaw, ["completeness", "readiness", "progress"]) ??
      firstDefined(root, ["completeness", "readiness", "progress"]),
    calculatedCompleteness,
  );
  const ai = normalizeAiSummary(root);
  const product = normalizeProduct(root, options, completeness, generatedAt);
  const id =
    asString(firstDefined(root, ["id", "passportId", "passport_id"])) ??
    `${slugifyFilename(product.name)}-${slugifyFilename(product.version)}`;

  return {
    id,
    schemaVersion:
      asString(firstDefined(root, ["schemaVersion", "schema_version"])) ?? "1.0",
    product,
    sections,
    overview: {
      completeness,
      sectionsTotal: sections.length,
      sectionsFilled: sections.filter((section) =>
        section.fields.some((field) => field.value.trim().length > 0),
      ).length,
      fieldsTotal: allFields.length,
      fieldsFilled,
      fieldsAi,
      fieldsNeedsReview,
      sourcesCount: sourceKeys.size,
    },
    ai,
    generatedAt: generatedAt ?? ai.generatedAt ?? product.updatedAt,
  };
}

function normalizeInlineMarkdown(text: string): string {
  return text.replace(/\*\*|__/g, "").replace(/\s+/g, " ").trim();
}

function parseAiText(text: string): AiBlock[] {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const blocks: AiBlock[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", text: normalizeInlineMarkdown(paragraph.join(" ")) });
      paragraph = [];
    }
  };

  const flushList = () => {
    if (list.length > 0) {
      blocks.push({ type: "list", items: list.map(normalizeInlineMarkdown).filter(Boolean) });
      list = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = line.match(/^#{1,6}\s+(.+)$/);

    if (heading) {
      flushParagraph();
      flushList();
      blocks.push({ type: "heading", text: normalizeInlineMarkdown(heading[1]) });
      continue;
    }

    const bullet = line.match(/^(?:[-*•]|\d+[.)])\s+(.+)$/);

    if (bullet) {
      flushParagraph();
      list.push(bullet[1]);
      continue;
    }

    const quote = line.match(/^>\s?(.+)$/);

    if (quote) {
      flushParagraph();
      flushList();
      blocks.push({ type: "callout", text: normalizeInlineMarkdown(quote[1]) });
      continue;
    }

    flushList();
    paragraph.push(line);
  }

  flushParagraph();
  flushList();

  return blocks.filter((block) => (block.items?.length ?? 0) > 0 || Boolean(block.text));
}

function normalizeAiBlocks(rawBlocks: unknown): AiBlock[] {
  if (!Array.isArray(rawBlocks)) {
    return [];
  }

  return rawBlocks.flatMap((entry): AiBlock[] => {
    if (typeof entry === "string") {
      const text = normalizeInlineMarkdown(entry);

      return text ? [{ type: "paragraph", text }] : [];
    }

    if (!isRecord(entry)) {
      return [];
    }

    const type = asString(firstDefined(entry, ["type", "kind", "role"]))?.toLowerCase() ?? "";
    const text =
      asString(firstDefined(entry, ["text", "content", "value", "body"])) ??
      asString(firstDefined(entry, ["title", "heading"]));
    const itemsRaw = firstDefined(entry, ["items", "points", "list", "bullets"]);
    const items = Array.isArray(itemsRaw)
      ? itemsRaw.map((item) => formatFieldValue(item)).filter(Boolean)
      : [];

    if (items.length > 0 || ["list", "bullets", "ul", "ol", "numbered-list"].includes(type)) {
      return items.length > 0 ? [{ type: "list", items }] : [];
    }

    if (!text) {
      return [];
    }

    if (["heading", "title", "h1", "h2", "h3", "h4"].includes(type) || entry.level !== undefined) {
      return [{ type: "heading", text: normalizeInlineMarkdown(text) }];
    }

    if (["callout", "note", "warning", "quote", "important"].includes(type)) {
      return [{ type: "callout", text: normalizeInlineMarkdown(text) }];
    }

    return [{ type: "paragraph", text: normalizeInlineMarkdown(text) }];
  });
}

export function normalizeAiConclusion(raw: unknown): AiConclusion {
  const root = unwrapRecord(raw, ["data", "conclusion", "aiConclusion", "ai", "result"]);
  const title =
    asString(firstDefined(root, ["title", "heading", "name"])) ?? "Аналитическое заключение";
  const rawBlocks = normalizeAiBlocks(
    firstDefined(root, ["blocks", "contentBlocks", "chunks", "sections"]),
  );
  const rawText = asString(
    firstDefined(root, ["content", "text", "fullText", "full_text", "markdown", "body", "message"]),
  );
  const blocks = rawBlocks.length > 0 ? rawBlocks : rawText ? parseAiText(rawText) : [];

  if (blocks.length === 0) {
    throw new Error("В ответе API нет текста заключения.");
  }

  const rawSources = firstDefined(root, ["sources", "references", "usedSources"]);
  const sources = Array.isArray(rawSources)
    ? rawSources
        .map((source) => normalizeSource(source))
        .filter((source): source is SourceRef => source !== undefined)
    : [];

  return {
    title,
    generatedAt:
      normalizeDate(firstDefined(root, ["generatedAt", "createdAt", "date"])) ??
      normalizeDate(firstDefined(root, ["updatedAt"])),
    model: asString(firstDefined(root, ["model", "modelName", "generator"])),
    blocks,
    sources,
  };
}
