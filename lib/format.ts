import type { SourceType } from "@/lib/types";

export const SOURCE_TYPE_LABELS: Record<SourceType, string> = {
  repo: "Репозиторий",
  file: "Файл",
  sbom: "SBOM",
  scanner: "Сканер",
  docs: "Документация",
  ci: "CI/CD",
  ai: "ИИ",
  manual: "Вручную",
  registry: "Реестр",
  other: "Источник",
};

const DEFAULT_TIME_ZONE = "Europe/Moscow";

function resolveTimeZone(value: string | undefined): string {
  const timeZone = value?.trim() || DEFAULT_TIME_ZONE;

  try {
    new Intl.DateTimeFormat("ru-RU", { timeZone });

    return timeZone;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

const displayTimeZone = resolveTimeZone(process.env.NEXT_PUBLIC_DISPLAY_TIMEZONE);

const dateTimeFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: displayTimeZone,
});

const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: displayTimeZone,
});

function toDate(value: string | undefined): Date | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(value: string | undefined, fallback = "дата не указана"): string {
  const date = toDate(value);

  return date ? dateTimeFormatter.format(date).replace(" г.", "") : fallback;
}

export function formatDate(value: string | undefined, fallback = "дата не указана"): string {
  const date = toDate(value);

  return date ? dateFormatter.format(date).replace(" г.", "") : fallback;
}

export function pluralize(count: number, forms: [string, string, string]): string {
  const mod100 = Math.abs(count) % 100;
  const mod10 = mod100 % 10;

  if (mod100 >= 11 && mod100 <= 14) {
    return forms[2];
  }

  if (mod10 === 1) {
    return forms[0];
  }

  if (mod10 >= 2 && mod10 <= 4) {
    return forms[1];
  }

  return forms[2];
}

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round(value)));
}

export function safeHttpUrl(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  try {
    const url = new URL(value);

    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function humanizeKey(value: string): string {
  const spaced = value
    .replace(/([a-zа-яё0-9])([A-ZА-ЯЁ])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!spaced) {
    return "Поле";
  }

  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function slugifyFilename(value: string): string {
  const map: Record<string, string> = {
    а: "a",
    б: "b",
    в: "v",
    г: "g",
    д: "d",
    е: "e",
    ё: "e",
    ж: "zh",
    з: "z",
    и: "i",
    й: "y",
    к: "k",
    л: "l",
    м: "m",
    н: "n",
    о: "o",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    у: "u",
    ф: "f",
    х: "h",
    ц: "ts",
    ч: "ch",
    ш: "sh",
    щ: "sch",
    ъ: "",
    ы: "y",
    ь: "",
    э: "e",
    ю: "yu",
    я: "ya",
  };

  return (
    value
      .toLowerCase()
      .split("")
      .map((character) => map[character] ?? character)
      .join("")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "passport"
  );
}
