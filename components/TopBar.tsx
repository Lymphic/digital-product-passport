"use client";

import { Download, LoaderCircle } from "lucide-react";

import { BrandMark } from "@/components/BrandMark";
import { ConnectionBadge } from "@/components/ConnectionBadge";
import type { DataMode } from "@/lib/types";

interface TopBarProps {
  mode: DataMode;
  hasPassport: boolean;
  isExporting: boolean;
  disabled?: boolean;
  onExport: () => void;
}

export function TopBar({ mode, hasPassport, isExporting, disabled = false, onExport }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar__inner">
        <a aria-label="Паспорт, к началу страницы" className="brand" href="#top">
          <BrandMark size={38} />
          <span className="brand__name">Паспорт</span>
          <span aria-hidden="true" className="brand__divider" />
          <span className="brand__tagline">цифровой паспорт ПО</span>
        </a>

        {hasPassport ? (
          <nav aria-label="Навигация по паспорту" className="topbar__nav">
            <a href="#passport">Паспорт</a>
            <a href="#sections">Разделы</a>
            <a href="#conclusion">Заключение</a>
          </nav>
        ) : null}

        <div className="topbar__actions">
          <ConnectionBadge mode={mode} />
          {hasPassport ? (
            <button
              aria-busy={isExporting}
              className="button button--dark button--small topbar__export"
              disabled={isExporting || disabled}
              onClick={onExport}
              title={disabled ? "Дождитесь загрузки паспорта" : undefined}
              type="button"
            >
              {isExporting ? (
                <LoaderCircle aria-hidden="true" className="spin" size={16} />
              ) : (
                <Download aria-hidden="true" size={16} />
              )}
              <span>{isExporting ? "Готовим PDF" : "Скачать PDF"}</span>
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
