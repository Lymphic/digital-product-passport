import { describe, expect, it } from "vitest";

import { formatDate, formatDateTime, pluralize } from "@/lib/format";

describe("formatDateTime", () => {
  it("показывает время в фиксированном часовом поясе независимо от окружения", () => {
    expect(formatDateTime("2026-12-19T11:20:00.000Z")).toBe("19 декабря 2026 в 14:20");
    expect(formatDate("2026-12-19T23:30:00.000Z")).toBe("20 декабря 2026");
  });

  it("возвращает запасной текст для пустой и некорректной даты", () => {
    expect(formatDateTime(undefined)).toBe("дата не указана");
    expect(formatDateTime("not-a-date")).toBe("дата не указана");
  });
});

describe("pluralize", () => {
  it("согласует числительные", () => {
    expect([1, 2, 5, 11, 21, 24].map((count) => pluralize(count, ["поле", "поля", "полей"]))).toEqual([
      "поле",
      "поля",
      "полей",
      "полей",
      "поле",
      "поля",
    ]);
  });
});
