import { afterEach, describe, expect, it } from "vitest";

import { getRuntimeConfig } from "@/lib/api";

const originalEnvironment = {
  mode: process.env.NEXT_PUBLIC_DATA_MODE,
  url: process.env.NEXT_PUBLIC_API_URL,
  passportPath: process.env.NEXT_PUBLIC_API_PASSPORT_PATH,
  aiPath: process.env.NEXT_PUBLIC_API_AI_PATH,
};

afterEach(() => {
  process.env.NEXT_PUBLIC_DATA_MODE = originalEnvironment.mode;
  process.env.NEXT_PUBLIC_API_URL = originalEnvironment.url;
  process.env.NEXT_PUBLIC_API_PASSPORT_PATH = originalEnvironment.passportPath;
  process.env.NEXT_PUBLIC_API_AI_PATH = originalEnvironment.aiPath;
});

describe("getRuntimeConfig", () => {
  it("по умолчанию включает демо-режим", () => {
    delete process.env.NEXT_PUBLIC_DATA_MODE;
    delete process.env.NEXT_PUBLIC_API_URL;

    const config = getRuntimeConfig();

    expect(config.mode).toBe("demo");
    expect(config.passportPath).toBe("/api/passport");
    expect(config.aiPath).toBe("/api/passport/{id}/ai-conclusion");
  });

  it("включает API, если задан адрес", () => {
    delete process.env.NEXT_PUBLIC_DATA_MODE;
    process.env.NEXT_PUBLIC_API_URL = "https://api.example.org/";

    const config = getRuntimeConfig();

    expect(config.mode).toBe("api");
    expect(config.apiBaseUrl).toBe("https://api.example.org");
  });

  it("не переходит в API без адреса", () => {
    process.env.NEXT_PUBLIC_DATA_MODE = "api";
    delete process.env.NEXT_PUBLIC_API_URL;

    expect(getRuntimeConfig().mode).toBe("demo");
  });

  it("demo имеет приоритет над адресом API", () => {
    process.env.NEXT_PUBLIC_DATA_MODE = "demo";
    process.env.NEXT_PUBLIC_API_URL = "https://api.example.org";

    expect(getRuntimeConfig().mode).toBe("demo");
  });

  it("добавляет слеши к путям и читает переопределения", () => {
    process.env.NEXT_PUBLIC_DATA_MODE = "api";
    process.env.NEXT_PUBLIC_API_URL = "https://api.example.org";
    process.env.NEXT_PUBLIC_API_PASSPORT_PATH = "v1/passport";
    process.env.NEXT_PUBLIC_API_AI_PATH = "v1/passport/{id}/text";

    const config = getRuntimeConfig();

    expect(config.passportPath).toBe("/v1/passport");
    expect(config.aiPath).toBe("/v1/passport/{id}/text");
  });
});
