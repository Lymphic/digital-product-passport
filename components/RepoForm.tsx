"use client";

import { ArrowUpRight, CircleAlert, LoaderCircle } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";

import { GitHubIcon } from "@/components/GitHubIcon";
import { parseGitHubUrl } from "@/lib/github";
import type { DataMode, GitHubRepository } from "@/lib/types";

interface RepoFormProps {
  initialValue: string;
  isLoading: boolean;
  disabled?: boolean;
  mode: DataMode;
  onSubmit: (repository: GitHubRepository) => void | Promise<void>;
}

export function RepoForm({
  initialValue,
  isLoading,
  disabled = false,
  mode,
  onSubmit,
}: RepoFormProps) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isLoading || disabled) {
      return;
    }

    const result = parseGitHubUrl(value);

    if (!result.ok) {
      setError(result.error);
      inputRef.current?.focus();
      return;
    }

    setError(null);
    void onSubmit(result.repository);
  };

  return (
    <form className="repo-form" noValidate onSubmit={handleSubmit}>
      <div className="repo-form__intro">
        <span className="eyebrow">Источник данных</span>
        <h2>Собрать паспорт по репозиторию</h2>
      </div>

      <div className="repo-form__field">
        <label className="sr-only" htmlFor="repo-url">
          Ссылка на репозиторий GitHub
        </label>
        <div className={`repo-form__control${error ? " is-invalid" : ""}`}>
          <GitHubIcon className="repo-form__icon" size={20} />
          <input
            ref={inputRef}
            aria-describedby={error ? "repo-url-error" : "repo-url-hint"}
            aria-invalid={Boolean(error)}
            autoCapitalize="none"
            autoComplete="url"
            autoCorrect="off"
            enterKeyHint="send"
            id="repo-url"
            inputMode="url"
            name="repositoryUrl"
            onChange={(event) => {
              setValue(event.target.value);

              if (error) {
                setError(null);
              }
            }}
            placeholder="https://github.com/владелец/репозиторий"
            spellCheck={false}
            type="url"
            value={value}
            disabled={disabled}
          />
          <button
            aria-busy={isLoading}
            className="button button--accent repo-form__submit"
            disabled={isLoading || disabled}
            type="submit"
          >
            {isLoading ? (
              <LoaderCircle aria-hidden="true" className="spin" size={18} />
            ) : null}
            <span>{isLoading ? "Собираем" : "Собрать паспорт"}</span>
            {isLoading ? null : <ArrowUpRight aria-hidden="true" size={18} />}
          </button>
        </div>

        <div className="repo-form__footer">
          {error ? (
            <p className="repo-form__error" id="repo-url-error" role="alert">
              <CircleAlert aria-hidden="true" size={15} />
              <span>{error}</span>
            </p>
          ) : (
            <p className="repo-form__hint" id="repo-url-hint">
              {mode === "demo"
                ? "В демо-режиме откроется пример паспорта для указанного адреса."
                : "Запрос уйдёт в API сервиса. Публичный репозиторий можно указать сразу."}
            </p>
          )}
          <span className="repo-form__mode">
            {mode === "demo" ? "Локальные данные" : "API-запрос"}
          </span>
        </div>
      </div>
    </form>
  );
}
