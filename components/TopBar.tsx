"use client";

import { Download, LoaderCircle, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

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
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [hasPassport]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [menuOpen]);

  return (
    <header className={hasPassport ? "topbar topbar--has-nav" : "topbar"} ref={headerRef}>
      <div className="topbar__inner">
        <a aria-label="Паспорт, к началу страницы" className="brand" href="#top">
          <BrandMark size={30} />
          <span className="brand__name">Паспорт</span>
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
            <>
              <button
                aria-busy={isExporting}
                className="button button--outline button--small topbar__export"
                disabled={isExporting || disabled}
                onClick={onExport}
                title={disabled ? "Дождитесь загрузки паспорта" : undefined}
                type="button"
              >
                {isExporting ? (
                  <LoaderCircle aria-hidden="true" className="spin" size={18} strokeWidth={1.5} />
                ) : (
                  <Download aria-hidden="true" size={18} strokeWidth={1.5} />
                )}
                <span>{isExporting ? "Готовим PDF" : "Скачать PDF"}</span>
              </button>
              <button
                aria-controls="topbar-mobile-nav"
                aria-expanded={menuOpen}
                aria-label={menuOpen ? "Закрыть навигацию" : "Открыть навигацию"}
                className="icon-button topbar__menu"
                onClick={() => setMenuOpen((open) => !open)}
                ref={menuButtonRef}
                type="button"
              >
                {menuOpen ? (
                  <X aria-hidden="true" size={18} strokeWidth={1.5} />
                ) : (
                  <Menu aria-hidden="true" size={18} strokeWidth={1.5} />
                )}
              </button>
            </>
          ) : null}
        </div>
      </div>

      {hasPassport && menuOpen ? (
        <nav
          aria-label="Навигация по паспорту"
          className="topbar__mobile-nav"
          id="topbar-mobile-nav"
        >
          <a href="#passport" onClick={() => setMenuOpen(false)}>
            Паспорт
          </a>
          <a href="#sections" onClick={() => setMenuOpen(false)}>
            Разделы
          </a>
          <a href="#conclusion" onClick={() => setMenuOpen(false)}>
            Заключение
          </a>
          <div className="topbar__mobile-mode">
            <ConnectionBadge mode={mode} />
          </div>
        </nav>
      ) : null}
    </header>
  );
}
