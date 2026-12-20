export function LoadingSections() {
  return (
    <section aria-live="polite" className="sections sections--loading">
      <div className="section-head">
        <div>
          <p className="section-label">Сборка паспорта</p>
          <h2>Получаем данные репозитория</h2>
        </div>
        <p className="section-head__note">
          Запрос отправлен. Разделы появятся, как только API вернёт ответ.
        </p>
      </div>
      <div aria-hidden="true" className="dossier">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="skeleton-section" key={index}>
            <div className="skeleton-section__head">
              <span className="skeleton-line skeleton-line--index" />
              <span className="skeleton-line skeleton-line--title" />
              <span className="skeleton-line skeleton-line--meta" />
            </div>
            <span className="skeleton-line skeleton-line--summary" />
            <div className="skeleton-section__grid">
              <span className="skeleton-line" />
              <span className="skeleton-line" />
              <span className="skeleton-line" />
              <span className="skeleton-line skeleton-line--short" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only" role="status">
        Собираем паспорт, ожидаем ответ API
      </span>
    </section>
  );
}
