import type { DataMode } from "@/lib/types";

interface ConnectionBadgeProps {
  mode: DataMode;
}

export function ConnectionBadge({ mode }: ConnectionBadgeProps) {
  const full = mode === "api" ? "API-режим" : "Демо-режим";
  const short = mode === "api" ? "API" : "Демо";

  return (
    <span
      aria-label={full}
      className={`mode-badge mode-badge--${mode}`}
      title={mode === "api" ? "Данные запрашиваются из API" : "Показан локальный пример паспорта"}
    >
      <span aria-hidden="true" className="mode-badge__dot" />
      <span aria-hidden="true" className="mode-badge__full">
        {full}
      </span>
      <span aria-hidden="true" className="mode-badge__short">
        {short}
      </span>
    </span>
  );
}
