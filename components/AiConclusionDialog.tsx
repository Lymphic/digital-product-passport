"use client";

import {
  BookOpenText,
  CircleAlert,
  Clock3,
  Cpu,
  Info,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useRef } from "react";

import { SourceBadge } from "@/components/SourceBadge";
import { formatDateTime, pluralize } from "@/lib/format";
import type { AiBlock, AiConclusion } from "@/lib/types";

export type AiLoadStatus = "idle" | "loading" | "success" | "error";

interface AiConclusionDialogProps {
  open: boolean;
  passportName: string;
  status: AiLoadStatus;
  conclusion: AiConclusion | null;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
}

function renderAiBlock(block: AiBlock, index: number) {
  if (block.type === "heading") {
    return (
      <h3 className="ai-document__heading" key={`heading-${index}`}>
        {block.text}
      </h3>
    );
  }

  if (block.type === "list") {
    return (
      <ul className="ai-document__list" key={`list-${index}`}>
        {block.items?.map((item, itemIndex) => (
          <li key={`${itemIndex}-${item}`}>{item}</li>
        ))}
      </ul>
    );
  }

  if (block.type === "callout") {
    return (
      <aside className="ai-callout" key={`callout-${index}`} role="note">
        <Info aria-hidden="true" size={18} />
        <p>{block.text}</p>
      </aside>
    );
  }

  return (
    <p className={index === 0 ? "ai-document__lead" : undefined} key={`paragraph-${index}`}>
      {block.text}
    </p>
  );
}

export function AiConclusionDialog({
  open,
  passportName,
  status,
  conclusion,
  error,
  onClose,
  onRetry,
}: AiConclusionDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (open && bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [open, conclusion]);

  const sourceCount = conclusion?.sources.length ?? 0;

  return (
    <dialog
      aria-labelledby="ai-dialog-title"
      className="ai-dialog"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      ref={dialogRef}
    >
      <div className="ai-dialog__panel">
        <header className="ai-dialog__header">
          <div className="ai-dialog__heading">
            <span className="ai-dialog__eyebrow">
              <Sparkles aria-hidden="true" size={15} />
              Полный текст заключения
            </span>
            <h2 id="ai-dialog-title">
              {status === "success" && conclusion
                ? conclusion.title
                : "Аналитическое заключение"}
            </h2>
            <p>{passportName}</p>
          </div>
          <button
            aria-label="Закрыть окно заключения"
            className="icon-button ai-dialog__close"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </header>

        {status === "success" && conclusion ? (
          <div className="ai-dialog__meta">
            {conclusion.generatedAt ? (
              <span>
                <Clock3 aria-hidden="true" size={14} />
                Сформировано {formatDateTime(conclusion.generatedAt)}
              </span>
            ) : null}
            {conclusion.model ? (
              <span>
                <Cpu aria-hidden="true" size={14} />
                {conclusion.model}
              </span>
            ) : null}
            {sourceCount > 0 ? (
              <span>
                <BookOpenText aria-hidden="true" size={14} />
                {sourceCount} {pluralize(sourceCount, ["источник", "источника", "источников"])}
              </span>
            ) : null}
          </div>
        ) : null}

        <div
          aria-busy={status === "loading"}
          className="ai-dialog__body"
          ref={bodyRef}
        >
          {status === "loading" || status === "idle" ? (
            <div aria-label="Загружаем полный текст заключения" className="ai-skeleton" role="status">
              <span className="skeleton-line skeleton-line--title" />
              <span className="skeleton-line" />
              <span className="skeleton-line" />
              <span className="skeleton-line skeleton-line--short" />
              <span className="skeleton-line skeleton-line--space" />
              <span className="skeleton-line skeleton-line--heading" />
              <span className="skeleton-line" />
              <span className="skeleton-line" />
              <span className="skeleton-line skeleton-line--medium" />
              <span className="sr-only">Загружаем полный текст заключения</span>
            </div>
          ) : null}

          {status === "error" ? (
            <div className="ai-dialog__state" role="alert">
              <span className="ai-dialog__state-icon">
                <CircleAlert aria-hidden="true" size={24} />
              </span>
              <h3>Не удалось загрузить текст</h3>
              <p>{error ?? "Сервис не вернул заключение. Попробуйте ещё раз."}</p>
              <button className="button button--dark" onClick={onRetry} type="button">
                <RefreshCw aria-hidden="true" size={16} />
                <span>Повторить запрос</span>
              </button>
            </div>
          ) : null}

          {status === "success" && conclusion ? (
            <article className="ai-document">
              {conclusion.blocks.map(renderAiBlock)}
              {conclusion.sources.length > 0 ? (
                <footer className="ai-document__sources">
                  <span className="ai-document__sources-title">Источники заключения</span>
                  <div className="ai-document__sources-list">
                    {conclusion.sources.map((source, index) => (
                      <SourceBadge key={`${index}-${source.label}`} source={source} />
                    ))}
                  </div>
                </footer>
              ) : null}
            </article>
          ) : null}
        </div>

        <footer className="ai-dialog__footer">
          <p>
            Автоматически заполненные значения отмечены в карточках и требуют проверки
            ответственным за продукт.
          </p>
          <button className="button button--dark" onClick={onClose} type="button">
            Закрыть
          </button>
        </footer>
      </div>
    </dialog>
  );
}
