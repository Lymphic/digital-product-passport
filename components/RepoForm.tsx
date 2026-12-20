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
    <form aria-labelledby="repo-form-title" className="repo-form" noValidate onSubmit={handleSubmit}>
      <div className="repo-form__intro">
        <h2 id="repo-form-title">Собрать паспорт</h2>
        <p>
          {mode === "demo"
            ? "Укажите ссылку на репозиторий GitHub. В демо-режиме откроется пример паспорта для этого адреса."
            : "Укажите ссылку на репозиторий GitHub. Запрос уйдёт в API сервиса."}
        </p>
      </div>

      <div className="repo-form__field">
        <label className="repo-form__label" htmlFor="repo-url">
          Ссылка на GitHub
        </label>
        <div className="repo-form__row">
          <div className={`repo-form__input${error ? " is-invalid" : ""}`}>
            <GitHubIcon className="repo-form__icon" size={18} />
            <input
              ref={inputRef}
              aria-describedby={error ? "repo-url-error" : undefined}
              aria-invalid={Boolean(error)}
              autoCapitalize="none"
              autoComplete="url"
              autoCorrect="off"
              disabled={disabled}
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
            />
          </div>
          <button
            aria-busy={isLoading}
            className="button button--primary repo-form__submit"
            disabled={isLoading || disabled}
            type="submit"
          >
            {isLoading ? (
              <LoaderCircle aria-hidden="true" className="spin" size={18} strokeWidth={1.5} />
            ) : null}
            <span>{isLoading ? "Собираем" : "Собрать паспорт"}</span>
            {isLoading ? null : <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.5} />}
          </button>
        </div>

        <div className="repo-form__footer">
          {error ? (
            <p className="repo-form__error" id="repo-url-error" role="alert">
              <CircleAlert aria-hidden="true" size={18} strokeWidth={1.5} />
              <span>{error}</span>
            </p>
          ) : null}
        </div>
      </div>
    </form>
  );
}
