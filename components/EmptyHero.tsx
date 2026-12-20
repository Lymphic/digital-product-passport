import { CANONICAL_SECTIONS } from "@/lib/sections";
import { getSectionIcon } from "@/components/section-icons";

export function EmptyHero() {
  return (
    <section aria-labelledby="empty-title" className="hero hero--empty">
      <div className="hero__grid">
        <div className="hero__main">
          <span className="eyebrow">
            <span aria-hidden="true" className="eyebrow__line" />
            Цифровой паспорт программного продукта
          </span>
          <h1 className="hero__title" id="empty-title">
            Паспорт продукта начинается с репозитория
          </h1>
          <p className="hero__lead">
            Укажите ссылку на GitHub. Сервис соберёт сведения из репозитория, документации,
            конфигураций и результатов анализа, затем разложит их по шести разделам документа.
          </p>
          <ul aria-label="Что можно сделать с паспортом" className="empty-capabilities">
            <li>
              <span>01</span>
              Проверить полноту и готовность продукта к передаче
            </li>
            <li>
              <span>02</span>
              Открыть полный текст аналитического заключения
            </li>
            <li>
              <span>03</span>
              Сохранить паспорт в PDF одним нажатием
            </li>
          </ul>
        </div>

        <aside aria-labelledby="brief-title" className="brief-card">
          <span className="brief-card__eyebrow">Структура документа</span>
          <h2 id="brief-title">Шесть разделов паспорта</h2>
          <ol className="brief-card__list">
            {CANONICAL_SECTIONS.map((section) => {
              const Icon = getSectionIcon(section.id);

              return (
                <li key={section.id}>
                  <span className="brief-card__number">{section.number}</span>
                  <span className="brief-card__icon">
                    <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
                  </span>
                  <span>{section.title}</span>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </section>
  );
}
