import type { GitHubUrlResult } from "@/lib/types";

const ownerPattern = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const repoPattern = /^[A-Za-z0-9._-]+$/;

function normalizeInput(value: string): string {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  if (/^github\.com\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }

  return trimmed;
}

export function parseGitHubUrl(value: string): GitHubUrlResult {
  const normalized = normalizeInput(value);

  if (!normalized) {
    return { ok: false, error: "Вставьте ссылку на репозиторий GitHub." };
  }

  if (/\s/.test(normalized)) {
    return { ok: false, error: "Ссылка не должна содержать пробелы." };
  }

  let url: URL;

  try {
    url = new URL(normalized);
  } catch {
    return {
      ok: false,
      error: "Нужна ссылка вида https://github.com/владелец/репозиторий.",
    };
  }

  const host = url.hostname.toLowerCase();

  if (host !== "github.com" && host !== "www.github.com") {
    return { ok: false, error: "Поддерживаются только ссылки на github.com." };
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { ok: false, error: "Ссылка должна начинаться с https://." };
  }

  const segments = url.pathname
    .split("/")
    .filter(Boolean)
    .map((segment) => decodeURIComponent(segment));

  if (segments.length < 2) {
    return {
      ok: false,
      error: "В ссылке не хватает владельца или названия репозитория.",
    };
  }

  const owner = segments[0];
  const repo = segments[1].replace(/\.git$/i, "");

  if (!ownerPattern.test(owner) || !repoPattern.test(repo) || repo === "." || repo === "..") {
    return {
      ok: false,
      error: "Проверьте имя владельца и репозитория в ссылке.",
    };
  }

  let branch: string | undefined;

  if (segments[2] === "tree" && segments[3]) {
    branch = segments.slice(3).join("/");
  }

  return {
    ok: true,
    repository: {
      owner,
      repo,
      repositoryUrl: `https://github.com/${owner}/${repo}`,
      branch,
    },
  };
}
