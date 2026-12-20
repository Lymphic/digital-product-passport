import { normalizeAiConclusion, normalizePassport } from "@/lib/normalize";
import type { AiConclusion, DataMode, Passport } from "@/lib/types";

const REQUEST_TIMEOUT_MS = 30_000;
const DEMO_LATENCY_MS = 450;

export type ApiErrorCode = "network" | "timeout" | "http" | "invalid" | "format";

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status?: number;

  constructor(code: ApiErrorCode, message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export interface RuntimeConfig {
  mode: DataMode;
  apiBaseUrl: string;
  passportPath: string;
  aiPath: string;
}

interface RequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

interface FetchedJson {
  payload: unknown;
}

function cleanBasePath(value: string | undefined): string {
  const trimmed = (value ?? "").trim();

  if (!trimmed || trimmed === "/") {
    return "";
  }

  return `/${trimmed.replace(/^\/+|\/+$/g, "")}`;
}

function ensureLeadingSlash(value: string): string {
  return value.startsWith("/") ? value : `/${value}`;
}

function removeTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

function isAbsoluteUrl(value: string): boolean {
  return /^https?:\/\//i.test(value);
}

export function getPublicAssetPath(path: string): string {
  return `${cleanBasePath(process.env.NEXT_PUBLIC_BASE_PATH)}${ensureLeadingSlash(path)}`;
}

export function getRuntimeConfig(): RuntimeConfig {
  const configuredMode = process.env.NEXT_PUBLIC_DATA_MODE?.trim().toLowerCase();
  const apiBaseUrl = removeTrailingSlash(process.env.NEXT_PUBLIC_API_URL?.trim() ?? "");
  const mode: DataMode =
    configuredMode === "demo"
      ? "demo"
      : configuredMode === "api"
        ? apiBaseUrl
          ? "api"
          : "demo"
        : apiBaseUrl
          ? "api"
          : "demo";

  return {
    mode,
    apiBaseUrl,
    passportPath: ensureLeadingSlash(
      process.env.NEXT_PUBLIC_API_PASSPORT_PATH?.trim() || "/api/passport",
    ),
    aiPath: ensureLeadingSlash(
      process.env.NEXT_PUBLIC_API_AI_PATH?.trim() || "/api/passport/{id}/ai-conclusion",
    ),
  };
}

export function getDataMode(): DataMode {
  return getRuntimeConfig().mode;
}

function resolveEndpoint(baseUrl: string, path: string): string {
  if (isAbsoluteUrl(path)) {
    return path;
  }

  return `${baseUrl}${ensureLeadingSlash(path)}`;
}

export function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (typeof error === "object" &&
      error !== null &&
      "name" in error &&
      (error as { name?: string }).name === "AbortError")
  );
}

function createRequestSignal(parent: AbortSignal | undefined, timeoutMs: number) {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onParentAbort = () => controller.abort();

  if (parent) {
    if (parent.aborted) {
      controller.abort();
    } else {
      parent.addEventListener("abort", onParentAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      clearTimeout(timer);
      parent?.removeEventListener("abort", onParentAbort);
    },
  };
}

function extractErrorMessage(payload: unknown): string | undefined {
  if (typeof payload !== "object" || payload === null) {
    return undefined;
  }

  const record = payload as Record<string, unknown>;

  for (const key of ["message", "detail", "error", "errorMessage", "title"]) {
    const value = record[key];

    if (typeof value === "string" && value.trim()) {
      return value.trim().slice(0, 240);
    }

    if (typeof value === "object" && value !== null && "message" in value) {
      const nested = (value as { message?: unknown }).message;

      if (typeof nested === "string" && nested.trim()) {
        return nested.trim().slice(0, 240);
      }
    }
  }

  return undefined;
}

function httpErrorMessage(status: number, payload: unknown): string {
  if (status === 401 || status === 403) {
    return "API отклонил запрос. Проверьте адрес сервиса и правила доступа.";
  }

  if (status === 404) {
    return "Метод API не найден. Проверьте путь в настройках приложения.";
  }

  if (status === 413) {
    return "Слишком большой объём данных для одного запроса.";
  }

  if (status === 429) {
    return "Сервис временно ограничил частоту запросов. Повторите попытку позже.";
  }

  if (status >= 500) {
    return `API временно недоступен, код ответа ${status}.`;
  }

  return extractErrorMessage(payload) ?? `API вернул ошибку, код ответа ${status}.`;
}

async function fetchJson(
  url: string,
  init: RequestInit,
  { signal, timeoutMs = REQUEST_TIMEOUT_MS }: RequestOptions = {},
): Promise<FetchedJson> {
  const request = createRequestSignal(signal, timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      signal: request.signal,
      headers: {
        Accept: "application/json",
        ...init.headers,
      },
    });
    const text = await response.text();
    let payload: unknown;

    if (text) {
      try {
        payload = JSON.parse(text) as unknown;
      } catch {
        if (!response.ok) {
          throw new ApiError("http", httpErrorMessage(response.status, undefined), response.status);
        }

        throw new ApiError("invalid", "API вернул ответ не в формате JSON.");
      }
    }

    if (!response.ok) {
      throw new ApiError("http", httpErrorMessage(response.status, payload), response.status);
    }

    if (!text) {
      throw new ApiError("invalid", "API вернул пустой ответ.");
    }

    return { payload };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (request.didTimeout()) {
      throw new ApiError(
        "timeout",
        "Сервер не ответил за 30 секунд. Проверьте доступность API и повторите попытку.",
      );
    }

    if (signal?.aborted || isAbortError(error)) {
      throw error;
    }

    throw new ApiError(
      "network",
      "Не удалось связаться с API. Проверьте адрес сервиса, сеть и настройки CORS.",
    );
  } finally {
    request.cleanup();
  }
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Запрос отменён", "AbortError"));
      return;
    }

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Запрос отменён", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export interface PassportRequestOptions {
  signal?: AbortSignal;
  branch?: string;
}

export async function fetchPassport(
  repositoryUrl: string,
  options: PassportRequestOptions = {},
): Promise<Passport> {
  const config = getRuntimeConfig();

  if (config.mode === "demo") {
    await wait(DEMO_LATENCY_MS, options.signal);
    const { payload } = await fetchJson(
      getPublicAssetPath("/demo/passport.json"),
      { cache: "no-store" },
      { signal: options.signal },
    );

    return normalizePassport(payload, {
      repositoryUrl,
      preferRepositoryUrl: true,
    });
  }

  if (!config.apiBaseUrl) {
    throw new ApiError("network", "Не задан адрес API. Укажите NEXT_PUBLIC_API_URL.");
  }

  const body: Record<string, string> = { repositoryUrl };

  if (options.branch) {
    body.branch = options.branch;
  }

  const { payload } = await fetchJson(
    resolveEndpoint(config.apiBaseUrl, config.passportPath),
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
    { signal: options.signal },
  );

  try {
    return normalizePassport(payload, { repositoryUrl });
  } catch {
    throw new ApiError(
      "format",
      "Ответ API получен, но его структура не соответствует паспорту. Проверьте контракт в docs/API.md.",
    );
  }
}

export interface AiConclusionRequestOptions {
  signal?: AbortSignal;
}

export async function fetchAiConclusion(
  passportId: string,
  options: AiConclusionRequestOptions = {},
): Promise<AiConclusion> {
  const config = getRuntimeConfig();
  let payload: unknown;

  if (config.mode === "demo") {
    await wait(DEMO_LATENCY_MS, options.signal);
    const result = await fetchJson(
      getPublicAssetPath("/demo/ai-conclusion.json"),
      { cache: "no-store" },
      { signal: options.signal },
    );
    payload = result.payload;
  } else {
    if (!config.apiBaseUrl) {
      throw new ApiError("network", "Не задан адрес API. Укажите NEXT_PUBLIC_API_URL.");
    }

    const endpoint = resolveEndpoint(
      config.apiBaseUrl,
      config.aiPath.replace("{id}", encodeURIComponent(passportId)),
    );
    const result = await fetchJson(
      endpoint,
      { method: "GET" },
      { signal: options.signal },
    );
    payload = result.payload;
  }

  try {
    return normalizeAiConclusion(payload);
  } catch {
    throw new ApiError(
      "format",
      "API вернул ответ, но в нём нет текста заключения. Проверьте контракт в docs/API.md.",
    );
  }
}
