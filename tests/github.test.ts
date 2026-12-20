import { describe, expect, it } from "vitest";

import { parseGitHubUrl } from "@/lib/github";

describe("parseGitHubUrl", () => {
  it("принимает ссылку с протоколом, .git и завершающим слешем", () => {
    const result = parseGitHubUrl("https://github.com/Owner/repo.git/");

    expect(result.ok).toBe(true);

    if (result.ok) {
      expect(result.repository).toEqual({
        owner: "Owner",
        repo: "repo",
        repositoryUrl: "https://github.com/Owner/repo",
        branch: undefined,
      });
    }
  });

  it("добавляет протокол к короткой ссылке и разбирает ветку", () => {
    const result = parseGitHubUrl("github.com/acme/platform/tree/feature/new-ui");

    expect(result.ok).toBe(true);

    if (result.ok) {
      expect(result.repository.repositoryUrl).toBe("https://github.com/acme/platform");
      expect(result.repository.branch).toBe("feature/new-ui");
    }
  });

  it("принимает www.github.com и отбрасывает лишние сегменты", () => {
    const result = parseGitHubUrl("https://www.github.com/acme/platform/issues/42");

    expect(result.ok).toBe(true);

    if (result.ok) {
      expect(result.repository.repositoryUrl).toBe("https://github.com/acme/platform");
      expect(result.repository.branch).toBeUndefined();
    }
  });

  it.each([
    ["", "Вставьте ссылку"],
    ["https://gitlab.com/acme/platform", "только ссылки на github.com"],
    ["https://github.com/acme", "не хватает"],
    ["https://github.com/acme/platform name", "пробелы"],
    ["https://github.com/bad_owner/platform", "Проверьте имя"],
    ["not a url", "пробелы"],
  ])("отклоняет некорректный ввод %j", (input, expectedError) => {
    const result = parseGitHubUrl(input);

    expect(result.ok).toBe(false);

    if (!result.ok) {
      expect(result.error).toContain(expectedError);
    }
  });

  it("не принимает владельца или репозиторий из одного дефиса", () => {
    expect(parseGitHubUrl("https://github.com/-/repo").ok).toBe(false);
    expect(parseGitHubUrl("https://github.com/owner/.").ok).toBe(false);
    expect(parseGitHubUrl("https://github.com/owner/..").ok).toBe(false);
  });
});
