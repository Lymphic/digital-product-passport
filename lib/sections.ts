export interface CanonicalSectionDefinition {
  id:
    | "identification"
    | "technical"
    | "operations"
    | "legal"
    | "documentation"
    | "development";
  number: string;
  title: string;
  accent: string;
  aliases: string[];
  titleHints: string[];
  description: string;
}

export const CANONICAL_SECTIONS: CanonicalSectionDefinition[] = [
  {
    id: "identification",
    number: "01",
    title: "Идентификация",
    accent: "emerald",
    aliases: ["identification", "identity", "ident", "id", "общие сведения", "общие"],
    titleHints: ["идентификац", "общие сведения"],
    description: "Наименование, версия, правообладатель и назначение продукта.",
  },
  {
    id: "technical",
    number: "02",
    title: "Технические сведения",
    accent: "blue",
    aliases: ["technical", "tech", "technology", "technologies", "технические"],
    titleHints: ["техническ", "технологи"],
    description: "Стек, архитектура, развёртывание, интеграции и состав компонентов.",
  },
  {
    id: "operations",
    number: "03",
    title: "Эксплуатационные сведения",
    accent: "ochre",
    aliases: ["operations", "operation", "operational", "ops", "эксплуатация"],
    titleHints: ["эксплуатац", "сопровождени"],
    description: "Среда поставки, требования к инфраструктуре, резервное копирование и поддержка.",
  },
  {
    id: "legal",
    number: "04",
    title: "Правовые сведения",
    accent: "plum",
    aliases: ["legal", "law", "license", "licenses", "правовые", "лицензии"],
    titleHints: ["правов", "лицензион", "юридическ"],
    description: "Лицензия продукта, лицензионная чистота и правоустанавливающие документы.",
  },
  {
    id: "documentation",
    number: "05",
    title: "Документационные сведения",
    accent: "teal",
    aliases: ["documentation", "docs", "documents", "document", "документация"],
    titleHints: ["документац", "документ"],
    description: "Комплект документации, README, руководства, ADR и CHANGELOG.",
  },
  {
    id: "development",
    number: "06",
    title: "Процессы разработки",
    accent: "rust",
    aliases: [
      "development",
      "dev",
      "processes",
      "process",
      "development processes",
      "development-processes",
      "разработка",
      "процессы",
    ],
    titleHints: ["разработк", "процесс", "ci/cd"],
    description: "Репозиторий, конвейер сборки, тестирование, сканирование и релизный цикл.",
  },
];

export const CANONICAL_SECTION_IDS = new Set(
  CANONICAL_SECTIONS.map((section) => section.id),
);

export function getCanonicalSection(id: string) {
  return CANONICAL_SECTIONS.find((section) => section.id === id);
}
