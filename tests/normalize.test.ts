import { describe, expect, it } from "vitest";

import { normalizeAiConclusion, normalizePassport } from "@/lib/normalize";
import demoPassport from "@/public/demo/passport.json";

const canonicalTitles = [
  "Идентификация",
  "Технические сведения",
  "Эксплуатационные сведения",
  "Правовые сведения",
  "Документационные сведения",
  "Процессы разработки",
];

describe("normalizePassport", () => {
  it("раскладывает демо-JSON по шести разделам", () => {
    const passport = normalizePassport(demoPassport);

    expect(passport.sections.map((section) => section.title)).toEqual(canonicalTitles);
    expect(passport.sections).toHaveLength(6);
    expect(passport.overview.completeness).toBe(86);
    expect(passport.overview.fieldsTotal).toBe(30);
    expect(passport.overview.fieldsFilled).toBe(30);
    expect(passport.overview.fieldsNeedsReview).toBe(7);
    expect(passport.overview.sectionsFilled).toBe(6);
    expect(passport.overview.sourcesCount).toBe(26);
    expect(passport.product.name).toBe("Орион.Аналитика");
    expect(passport.product.status).toBe("ready");
  });

  it("принимает ответ API в обёртке data и с разделами в виде объекта", () => {
    const passport = normalizePassport({
      data: {
        id: "demo-1",
        productName: "Тестовый продукт",
        version: "1.2.0",
        repository: "https://github.com/acme/demo",
        sections: {
          identity: {
            summary: "Кто это.",
            completeness: 0.5,
            fields: [
              { label: "Наименование", value: "Тестовый продукт" },
              { label: "Владелец", value: "АО «Пример»", aiGenerated: true },
            ],
          },
          processes: {
            attributes: {
              ci: {
                label: "CI/CD",
                value: "GitLab CI",
                source: { label: "ci.yml", type: "ci" },
                verified: true,
              },
            },
            completeness: 75,
          },
        },
      },
    });

    expect(passport.id).toBe("demo-1");
    expect(passport.product.name).toBe("Тестовый продукт");
    expect(passport.product.version).toBe("1.2.0");
    expect(passport.product.repositoryUrl).toBe("https://github.com/acme/demo");
    expect(passport.sections).toHaveLength(6);
    expect(passport.sections[0].completeness).toBe(50);
    expect(passport.sections[0].fields).toHaveLength(2);
    expect(passport.sections[0].fields[1].aiGenerated).toBe(true);
    expect(passport.sections[5].completeness).toBe(75);
    expect(passport.sections[5].fields[0].source?.type).toBe("ci");
    expect(passport.sections[5].fields[0].verified).toBe(true);
    expect(passport.overview.completeness).toBe(21);
    expect(passport.product.status).toBe("draft");
  });

  it("сопоставляет разделы по названию и сохраняет нестандартные разделы", () => {
    const passport = normalizePassport({
      product: { name: "Продукт" },
      sections: [
        {
          id: "block-17",
          title: "Эксплуатационные сведения",
          fields: [{ label: "Режим", value: "On-premise" }],
        },
        {
          id: "security",
          title: "Безопасность",
          fields: [{ label: "SAST", value: "PT Application Inspector" }],
        },
      ],
    });

    expect(passport.sections[2].fields[0].value).toBe("On-premise");
    expect(passport.sections).toHaveLength(7);
    expect(passport.sections[6].id).toBe("security");
    expect(passport.sections[6].title).toBe("Безопасность");
    expect(passport.sections[6].completeness).toBe(100);
  });

  it("форматирует значения, ссылки и пометки источников", () => {
    const passport = normalizePassport({
      sections: [
        {
          id: "technical",
          fields: [
            {
              id: "os",
              label: "ОС",
              value: ["Astra Linux", "Ubuntu"],
              aiGenerated: true,
              verified: true,
              source: { label: "README.md" },
            },
            {
              label: "Документация",
              value: "https://example.org/docs",
            },
            {
              label: "Флаг",
              value: { name: "Включено", enabled: true },
              source: "SBOM CycloneDX",
            },
            {
              key: "emptyField",
              value: null,
            },
          ],
        },
      ],
    });

    const fields = passport.sections[1].fields;

    expect(fields[0].value).toBe("Astra Linux, Ubuntu");
    expect(fields[0].source?.type).toBe("docs");
    expect(fields[0].aiGenerated).toBe(true);
    expect(fields[0].verified).toBe(true);
    expect(fields[1].href).toBe("https://example.org/docs");
    expect(fields[2].value).toBe("Name: Включено; Enabled: Да");
    expect(fields[2].source?.type).toBe("sbom");
    expect(fields[3].value).toBe("");
    expect(fields[3].label).toBe("Empty Field");
  });

  it("использует URL из запроса только когда это разрешено", () => {
    const raw = {
      product: {
        name: "Продукт",
        repositoryUrl: "https://github.com/api/repo",
      },
    };
    const requested = "https://github.com/requested/repo";

    expect(normalizePassport(raw).product.repositoryUrl).toBe("https://github.com/api/repo");
    expect(
      normalizePassport(raw, { repositoryUrl: requested, preferRepositoryUrl: true }).product
        .repositoryUrl,
    ).toBe(requested);
    expect(normalizePassport(raw, { repositoryUrl: requested }).product.repositoryUrl).toBe(
      "https://github.com/api/repo",
    );
    expect(normalizePassport({}, { repositoryUrl: requested }).product.repositoryUrl).toBe(
      requested,
    );
  });

  it("устойчив к пустому и неожиданному ответу", () => {
    const passport = normalizePassport(null);

    expect(passport.product.name).toBe("Программный продукт");
    expect(passport.sections).toHaveLength(6);
    expect(passport.overview.completeness).toBe(0);
    expect(passport.overview.fieldsTotal).toBe(0);
    expect(passport.product.status).toBe("draft");
    expect(passport.sections.every((section) => section.fields.length === 0)).toBe(true);
  });
});

describe("normalizeAiConclusion", () => {
  it("разбирает текст с заголовками, списком и врезкой", () => {
    const conclusion = normalizeAiConclusion({
      data: {
        title: "Заключение",
        content:
          "## Общая оценка\n\nТекст вывода.\n\n- Первый пункт\n- Второй пункт\n\n> Важное замечание\n\nФинальный абзац.",
        generatedAt: "2026-12-19T11:24:00.000Z",
      },
    });

    expect(conclusion.title).toBe("Заключение");
    expect(conclusion.blocks).toEqual([
      { type: "heading", text: "Общая оценка" },
      { type: "paragraph", text: "Текст вывода." },
      { type: "list", items: ["Первый пункт", "Второй пункт"] },
      { type: "callout", text: "Важное замечание" },
      { type: "paragraph", text: "Финальный абзац." },
    ]);
  });

  it("принимает готовые блоки и источники", () => {
    const conclusion = normalizeAiConclusion({
      blocks: [
        { type: "heading", text: "Раздел" },
        { type: "paragraph", text: "Абзац с **выделением**." },
        { type: "list", items: ["Один", "Два"] },
        { type: "callout", text: "Врезка" },
      ],
      sources: [{ label: "README.md", type: "docs" }, "SBOM CycloneDX"],
    });

    expect(conclusion.blocks[1]).toEqual({ type: "paragraph", text: "Абзац с выделением." });
    expect(conclusion.blocks[2]).toEqual({ type: "list", items: ["Один", "Два"] });
    expect(conclusion.sources.map((source) => source.type)).toEqual(["docs", "sbom"]);
  });

  it("выбрасывает ошибку, если текста нет", () => {
    expect(() => normalizeAiConclusion({ title: "Пусто" })).toThrow(
      "В ответе API нет текста заключения.",
    );
  });
});
