import { BrandMark } from "@/components/BrandMark";
import type { DataMode } from "@/lib/types";

interface SiteFooterProps {
  mode: DataMode;
}

export function SiteFooter({ mode }: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <BrandMark size={28} />
          <span>Паспорт</span>
        </div>
        <p>
          Цифровой паспорт программного продукта. Сведения собираются из репозитория,
          документации, конфигураций и результатов анализа.
        </p>
        <span className="site-footer__mode">
          {mode === "demo" ? "Демо-режим: локальный пример данных" : "Данные API"}
        </span>
      </div>
    </footer>
  );
}
