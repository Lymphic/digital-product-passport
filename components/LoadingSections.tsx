export function LoadingSections() {
  return (
    <section aria-live="polite" className="sections sections--loading">
      <div className="sections__head">
        <div>
          <span className="eyebrow">
            <span aria-hidden="true" className="eyebrow__line" />
            Сборка паспорта
          </span>
          <h2>Получаем данные репозитория</h2>
        </div>
        <p>Запрос отправлен. Разделы появятся, как только API вернёт ответ.</p>
      </div>
      <div aria-hidden="true" className="section-grid">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="skeleton-card" key={index}>
            <div className="skeleton-card__top">
              <span className="skeleton-line skeleton-line--badge" />
              <span className="skeleton-line skeleton-line--percent" />
            </div>
            <span className="skeleton-line skeleton-line--title" />
            <span className="skeleton-line skeleton-line--short" />
            <span className="skeleton-line skeleton-line--space" />
            <span className="skeleton-line" />
            <span className="skeleton-line" />
            <span className="skeleton-line skeleton-line--medium" />
            <span className="skeleton-line skeleton-line--space" />
            <span className="skeleton-line" />
            <span className="skeleton-line skeleton-line--short" />
          </div>
        ))}
      </div>
      <span className="sr-only" role="status">
        Собираем паспорт, ожидаем ответ API
      </span>
    </section>
  );
}
