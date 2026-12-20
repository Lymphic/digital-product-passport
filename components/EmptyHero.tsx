import { CANONICAL_SECTIONS } from "@/lib/sections";

export function EmptyHero() {
  return (
    <section aria-labelledby="empty-title" className="hero hero--empty">
      <div className="hero__grid">
        <div className="hero__copy">
          <p className="hero__kicker">Цифровой паспорт ПО</p>
          <h1 id="empty-title">
            Паспорт продукта начинается с репозитория
          </h1>
          <p className="hero__lead">
            Укажите ссылку на GitHub. Сервис соберёт сведения из репозитория, документации,
            конфигураций и результатов анализа, затем разложит их по шести разделам документа.
          </p>
          <ul aria-label="Что можно сделать с паспортом" className="empty-steps">
            <li>
              <span className="empty-steps__number">01</span>
              Проверить полноту и готовность продукта к передаче
            </li>
            <li>
              <span className="empty-steps__number">02</span>
              Открыть полный текст аналитического заключения
            </li>
            <li>
              <span className="empty-steps__number">03</span>
              Сохранить паспорт в PDF одним нажатием
            </li>
          </ul>
        </div>

        <aside aria-labelledby="outline-title" className="passport-outline">
          <p className="passport-outline__label">Структура документа</p>
          <h2 id="outline-title">Шесть разделов паспорта</h2>
          <ol className="passport-outline__list">
            {CANONICAL_SECTIONS.map((section) => (
              <li className="outline-row" key={section.id}>
                <span className="outline-row__number">{section.number}</span>
                <span className="outline-row__title">{section.title}</span>
                <span className="outline-row__value">Ожидает данных</span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </section>
  );
}
