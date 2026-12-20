import { ArrowUpRight } from "lucide-react";

import { formatDateTime } from "@/lib/format";
import type { Passport } from "@/lib/types";

interface AiSummaryPanelProps {
  passport: Passport;
  disabled?: boolean;
  onOpen: () => void;
}

export function AiSummaryPanel({ passport, disabled = false, onOpen }: AiSummaryPanelProps) {
  const { ai } = passport;
  const preview =
    ai.preview ||
    "Полный текст заключения формируется по данным паспорта. Откройте его, чтобы прочитать выводы и рекомендации.";

  return (
    <section aria-labelledby="conclusion-title" className="conclusion" id="conclusion">
      <div className="conclusion__head">
        <div>
          <p className="section-label">Заключение</p>
          <h2 id="conclusion-title">Вывод по паспорту</h2>
        </div>
        {ai.generatedAt ? (
          <p className="conclusion__meta">Сформировано {formatDateTime(ai.generatedAt)}</p>
        ) : (
          <p className="conclusion__meta">Полный текст формируется отдельно</p>
        )}
      </div>

      <div className="conclusion__body">
        <div className="conclusion__main">
          <p className="conclusion__lead">{preview}</p>
          <button
            className="button button--outline"
            disabled={disabled}
            onClick={onOpen}
            title={disabled ? "Дождитесь загрузки паспорта" : undefined}
            type="button"
          >
            <span>Открыть полный текст</span>
            <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.5} />
          </button>
        </div>

        {ai.highlights.length > 0 ? (
          <aside aria-label="Ключевые наблюдения" className="conclusion__aside">
            <h3>На что обратить внимание</h3>
            <ul>
              {ai.highlights.map((highlight, index) => (
                <li key={`${index}-${highlight}`}>
                  <span aria-hidden="true" className="conclusion__bullet" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </div>
    </section>
  );
}
