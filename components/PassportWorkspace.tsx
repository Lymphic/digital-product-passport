"use client";

import { CircleAlert, LoaderCircle, RefreshCw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { AiConclusionDialog, type AiLoadStatus } from "@/components/AiConclusionDialog";
import { AiSummaryPanel } from "@/components/AiSummaryPanel";
import { EmptyHero } from "@/components/EmptyHero";
import { LoadingSections } from "@/components/LoadingSections";
import { PassportHero } from "@/components/PassportHero";
import { PassportPdfDocument } from "@/components/PassportPdfDocument";
import { RepoForm } from "@/components/RepoForm";
import { SectionCard } from "@/components/SectionCard";
import { SiteFooter } from "@/components/SiteFooter";
import { TopBar } from "@/components/TopBar";
import {
  ApiError,
  fetchAiConclusion,
  fetchPassport,
  isAbortError,
} from "@/lib/api";
import { slugifyFilename } from "@/lib/format";
import type {
  AiConclusion,
  DataMode,
  GitHubRepository,
  Passport,
} from "@/lib/types";

interface PassportWorkspaceProps {
  initialPassport: Passport | null;
  mode: DataMode;
}

interface Notice {
  title: string;
  message: string;
  canRetry?: boolean;
}

interface PdfOptions {
  margin?: [number, number, number, number];
  filename?: string;
  image?: { type?: "jpeg" | "png" | "webp"; quality?: number };
  html2canvas?: Record<string, unknown>;
  jsPDF?: { unit?: string; format?: string | [number, number]; orientation?: "portrait" | "landscape" };
  pagebreak?: { mode?: string[]; avoid?: string[]; before?: string[]; after?: string[] };
}

interface Html2PdfWorker {
  set(options: PdfOptions): Html2PdfWorker;
  from(element: HTMLElement): Html2PdfWorker;
  save(): Promise<void>;
}

type Html2PdfFactory = () => Html2PdfWorker;

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

export function PassportWorkspace({ initialPassport, mode }: PassportWorkspaceProps) {
  const [passport, setPassport] = useState<Passport | null>(initialPassport);
  const [repositoryInput, setRepositoryInput] = useState(
    initialPassport?.product.repositoryUrl ?? "",
  );
  const [isLoading, setIsLoading] = useState(false);
  const [passportError, setPassportError] = useState<Notice | null>(null);
  const [lastRepository, setLastRepository] = useState<GitHubRepository | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiStatus, setAiStatus] = useState<AiLoadStatus>("idle");
  const [aiError, setAiError] = useState<string | null>(null);
  const [conclusion, setConclusion] = useState<AiConclusion | null>(null);

  const passportRequestRef = useRef<AbortController | null>(null);
  const aiRequestRef = useRef<AbortController | null>(null);
  const exportRequestRef = useRef<AbortController | null>(null);
  const aiCacheRef = useRef<string | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      passportRequestRef.current?.abort();
      aiRequestRef.current?.abort();
      exportRequestRef.current?.abort();
    };
  }, []);

  const loadConclusion = useCallback(async (passportId: string) => {
    aiRequestRef.current?.abort();
    const controller = new AbortController();
    aiRequestRef.current = controller;
    setAiStatus("loading");
    setAiError(null);

    try {
      const result = await fetchAiConclusion(passportId, { signal: controller.signal });

      if (controller.signal.aborted) {
        return;
      }

      aiCacheRef.current = passportId;
      setConclusion(result);
      setAiStatus("success");
    } catch (error) {
      if (controller.signal.aborted || isAbortError(error)) {
        return;
      }

      setAiError(
        error instanceof ApiError
          ? error.message
          : "Не удалось загрузить заключение. Попробуйте ещё раз.",
      );
      setAiStatus("error");
    } finally {
      if (aiRequestRef.current === controller) {
        aiRequestRef.current = null;
      }
    }
  }, []);

  const handleRepoSubmit = useCallback(async (repository: GitHubRepository) => {
    passportRequestRef.current?.abort();
    const controller = new AbortController();
    passportRequestRef.current = controller;

    aiRequestRef.current?.abort();
    aiRequestRef.current = null;
    setAiOpen(false);
    setAiStatus((current) => (current === "loading" ? "idle" : current));
    setAiError(null);

    setLastRepository(repository);
    setIsLoading(true);
    setPassportError(null);
    setExportError(null);

    try {
      const nextPassport = await fetchPassport(repository.repositoryUrl, {
        branch: repository.branch,
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        return;
      }

      setPassport(nextPassport);
      setRepositoryInput(repository.repositoryUrl);
      setConclusion(null);
      setAiStatus("idle");
      setAiError(null);
      aiCacheRef.current = null;
    } catch (error) {
      if (controller.signal.aborted || isAbortError(error)) {
        return;
      }

      setPassportError({
        title: passport ? "Не удалось обновить паспорт" : "Не удалось собрать паспорт",
        message:
          error instanceof ApiError
            ? error.message
            : "Сервис вернул непредвиденную ошибку. Повторите попытку.",
        canRetry: true,
      });
    } finally {
      if (passportRequestRef.current === controller) {
        passportRequestRef.current = null;
        setIsLoading(false);
      }
    }
  }, [passport]);

  const openConclusion = () => {
    if (!passport) {
      return;
    }

    setAiOpen(true);

    if (conclusion && aiCacheRef.current === passport.id) {
      setAiStatus("success");
      return;
    }

    void loadConclusion(passport.id);
  };

  const closeConclusion = () => {
    aiRequestRef.current?.abort();
    aiRequestRef.current = null;
    setAiOpen(false);
    setAiError(null);
    setAiStatus((current) => (current === "loading" ? "idle" : current));
  };

  const retryConclusion = () => {
    if (passport) {
      void loadConclusion(passport.id);
    }
  };

  const retryPassport = () => {
    if (lastRepository) {
      void handleRepoSubmit(lastRepository);
    }
  };

  const handleExport = async () => {
    if (!passport || isExporting) {
      return;
    }

    setIsExporting(true);
    setExportError(null);

    const controller = new AbortController();
    exportRequestRef.current = controller;

    try {
      if (!conclusion || aiCacheRef.current !== passport.id) {
        try {
          const fetchedConclusion = await fetchAiConclusion(passport.id, {
            signal: controller.signal,
          });

          if (controller.signal.aborted) {
            return;
          }

          aiCacheRef.current = passport.id;
          flushSync(() => {
            setConclusion(fetchedConclusion);
            setAiStatus("success");
            setAiError(null);
          });
        } catch {
          if (controller.signal.aborted) {
            return;
          }

          // Если API заключения недоступен, PDF всё равно собирается из разделов и краткого вывода.
        }
      }

      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      await nextFrame();
      await nextFrame();

      const element = reportRef.current;

      if (!element) {
        throw new Error("Не найден контейнер документа для PDF.");
      }

      const html2pdf = (await import("html2pdf.js")).default as unknown as Html2PdfFactory;
      const options: PdfOptions = {
        margin: [10, 10, 12, 10],
        filename: `passport-${slugifyFilename(passport.product.name)}-${slugifyFilename(
          passport.product.version,
        )}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
        },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: {
          mode: ["css", "legacy"],
          avoid: [".pdf-card", ".pdf-field", ".pdf-ai__callout"],
          before: [".pdf-section--new-page"],
        },
      };

      await html2pdf().set(options).from(element).save();
    } catch {
      if (!controller.signal.aborted) {
        setExportError("Не удалось сформировать PDF. Попробуйте ещё раз.");
      }
    } finally {
      if (exportRequestRef.current === controller) {
        exportRequestRef.current = null;
      }

      setIsExporting(false);
    }
  };

  const hasPassport = Boolean(passport);
  const showErrorBanner = Boolean(passportError || exportError);

  return (
    <div className="app" id="top">
      <a className="skip-link" href="#passport">
        Перейти к паспорту
      </a>

      <TopBar
        disabled={isLoading}
        hasPassport={hasPassport}
        isExporting={isExporting}
        mode={mode}
        onExport={() => void handleExport()}
      />

      <main aria-busy={isLoading} className="page" id="passport">
        {passport ? (
          <>
            <PassportHero passport={passport} />

            <div className="repo-form-wrap">
              <RepoForm
                disabled={isExporting}
                initialValue={repositoryInput}
                isLoading={isLoading}
                mode={mode}
                onSubmit={handleRepoSubmit}
              />
            </div>

            {showErrorBanner ? (
              <div className="notice-stack">
                {passportError ? (
                  <div className="notice" role="alert">
                    <span className="notice__icon">
                      <CircleAlert aria-hidden="true" size={19} />
                    </span>
                    <div className="notice__content">
                      <strong>{passportError.title}</strong>
                      <p>
                        {passportError.message}
                        {passport ? " Показан предыдущий паспорт." : ""}
                      </p>
                    </div>
                    <div className="notice__actions">
                      {passportError.canRetry && lastRepository ? (
                        <button
                          className="button button--ghost button--small"
                          onClick={retryPassport}
                          type="button"
                        >
                          <RefreshCw aria-hidden="true" size={14} />
                          <span>Повторить</span>
                        </button>
                      ) : null}
                      <button
                        aria-label="Закрыть уведомление"
                        className="icon-button icon-button--small"
                        onClick={() => setPassportError(null)}
                        type="button"
                      >
                        <X aria-hidden="true" size={17} />
                      </button>
                    </div>
                  </div>
                ) : null}

                {exportError ? (
                  <div className="notice" role="alert">
                    <span className="notice__icon">
                      <CircleAlert aria-hidden="true" size={19} />
                    </span>
                    <div className="notice__content">
                      <strong>PDF не сформирован</strong>
                      <p>{exportError}</p>
                    </div>
                    <div className="notice__actions">
                      <button
                        aria-label="Закрыть уведомление"
                        className="icon-button icon-button--small"
                        onClick={() => setExportError(null)}
                        type="button"
                      >
                        <X aria-hidden="true" size={17} />
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className={isLoading ? "workspace-result is-updating" : "workspace-result"}>
              <AiSummaryPanel
                disabled={isLoading || isExporting}
                onOpen={openConclusion}
                passport={passport}
              />

              <section aria-labelledby="sections-title" className="sections" id="sections">
                <div className="sections__head">
                  <div>
                    <span className="eyebrow">
                      <span aria-hidden="true" className="eyebrow__line" />
                      Структура документа
                    </span>
                    <h2 id="sections-title">Шесть разделов паспорта</h2>
                  </div>
                  <p>
                    Каждое значение сопровождается источником. Автоматически заполненные поля
                    помечены и требуют проверки.
                  </p>
                </div>

                <div className="section-grid">
                  {passport.sections.map((section) => (
                    <SectionCard key={`${passport.id}-${section.id}`} section={section} />
                  ))}
                </div>
              </section>
            </div>
          </>
        ) : (
          <>
            <EmptyHero />

            <div className="repo-form-wrap">
              <RepoForm
                disabled={isExporting}
                initialValue={repositoryInput}
                isLoading={isLoading}
                mode={mode}
                onSubmit={handleRepoSubmit}
              />
            </div>

            {passportError ? (
              <div className="notice-stack">
                <div className="notice" role="alert">
                  <span className="notice__icon">
                    <CircleAlert aria-hidden="true" size={19} />
                  </span>
                  <div className="notice__content">
                    <strong>{passportError.title}</strong>
                    <p>{passportError.message}</p>
                  </div>
                  <div className="notice__actions">
                    {lastRepository ? (
                      <button
                        className="button button--ghost button--small"
                        onClick={retryPassport}
                        type="button"
                      >
                        <RefreshCw aria-hidden="true" size={14} />
                        <span>Повторить</span>
                      </button>
                    ) : null}
                    <button
                      aria-label="Закрыть уведомление"
                      className="icon-button icon-button--small"
                      onClick={() => setPassportError(null)}
                      type="button"
                    >
                      <X aria-hidden="true" size={17} />
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            {isLoading ? (
              <div className="loading-sections-wrap">
                <LoadingSections />
              </div>
            ) : null}
          </>
        )}

        {isLoading && passport ? (
          <div aria-live="polite" className="updating-pill" role="status">
            <LoaderCircle aria-hidden="true" className="spin" size={16} />
            Обновляем паспорт
          </div>
        ) : null}

        <span className="sr-only" role="status">
          {isLoading ? "Идёт сборка паспорта" : ""}
        </span>
      </main>

      <SiteFooter mode={mode} />

      {passport ? (
        <>
          <AiConclusionDialog
            conclusion={conclusion}
            error={aiError}
            onClose={closeConclusion}
            onRetry={retryConclusion}
            open={aiOpen}
            passportName={passport.product.name}
            status={aiStatus}
          />
          <PassportPdfDocument conclusion={conclusion} passport={passport} ref={reportRef} />
        </>
      ) : null}
    </div>
  );
}
