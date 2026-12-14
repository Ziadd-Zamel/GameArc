"use client";

import { CheckCircle2, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Button } from "./button";
import { FieldMessage, surface, toAsciiDigits } from "./field";

/** Per-game configuration: validation and lookup come from the game, never from one global rule. */
export type GameIdConfig = {
  /** "numeric" keeps digits only (leading zeros preserved); "text" allows letters, digits and symbols. */
  charset: "numeric" | "text";
  /** Full-value pattern the ID must match. */
  pattern: RegExp;
  maxLength: number;
  /** Whether the game offers an account lookup. Without it there is no verify button. */
  lookup: boolean;
  /** Optional second field (e.g. Server / Zone ID). */
  server?: { pattern: RegExp; maxLength: number };
};

/**
 * "unavailable": the provider's lookup is down or not offered right now. "error": the request itself failed
 * (network or server). Neither says anything about the ID, so neither marks the field invalid.
 */
export type LookupResult = { status: "found"; name: string } | { status: "notfound" } | { status: "unavailable" } | { status: "error" };
export type GameIdState = "empty" | "entered" | "invalid" | "ready" | "checking" | "found" | "notfound" | "unavailable" | "error";
type ResultState = { state: "checking" | "found" | "notfound" | "unavailable" | "error"; name?: string };
const RESULT_STATES = ["checking", "found", "notfound", "unavailable", "error"];

export type GameIdTexts = {
  label: string;
  serverLabel?: string;
  placeholder: string;
  serverPlaceholder?: string;
  helper: ReactNode;
  invalid: string;
  /** Shown when Verify is pressed with an empty field; falls back to `invalid`. */
  required?: string;
  verify: string;
  checking: string;
  found: string;
  notFound: string;
  unavailable: string;
  /** Network or server failure; falls back to `unavailable` when not given. */
  error?: string;
  retry: string;
  formatOk?: string;
  help: { label: string; title: string; steps: string[] };
};

const clean = (v: string, charset: GameIdConfig["charset"], max: number) => {
  const a = toAsciiDigits(v).trim();
  return (charset === "numeric" ? a.replace(/\D/g, "") : a.replace(/\s/g, "")).slice(0, max);
};

/**
 * Game account ID. Structure: label + help link · field (and server field) · separate pill verify button ·
 * one feedback line or a compact account result underneath. On narrow screens the button drops below.
 *
 * empty → entered (incomplete) → ready (valid format) → checking → found | notfound | unavailable;
 * invalid after leaving the field or trying to verify. Any edit clears the previous result.
 */
export function GameIdField({
  texts,
  config,
  lookup,
  defaultValue = "",
  defaultServer = "",
  demo,
  helpAction,
  onChange,
  className,
}: {
  texts: GameIdTexts;
  config: GameIdConfig;
  /** Simulated on the review board; no provider is contacted. */
  lookup?: (id: string, server?: string) => Promise<LookupResult>;
  defaultValue?: string;
  defaultServer?: string;
  /** Review-only: start in this state. */
  demo?: { state: GameIdState; name?: string };
  /** Replaces the built-in help toggle, e.g. with a popover or bottom sheet holding this game's guide. */
  helpAction?: ReactNode;
  /** Reports the current state and values, so a purchase flow can tell what is still missing. */
  onChange?: (info: { state: GameIdState; value: string; server: string; name?: string }) => void;
  className?: string;
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const [server, setServer] = useState(defaultServer);
  const [touched, setTouched] = useState(demo?.state === "invalid");
  const [result, setResult] = useState<ResultState | null>(demo && RESULT_STATES.includes(demo.state) ? { state: demo.state as ResultState["state"], name: demo.name } : null);
  const run = useRef(0);
  const [helpOpen, setHelpOpen] = useState(false);

  const idOk = config.pattern.test(value);
  const serverOk = !config.server || config.server.pattern.test(server);
  const formatOk = idOk && serverOk;
  // Pressing Verify on an empty field asks for the ID instead of doing nothing.
  const [askedEmpty, setAskedEmpty] = useState(false);
  const state: GameIdState = result ? result.state : !value ? (askedEmpty ? "invalid" : "empty") : formatOk ? "ready" : touched ? "invalid" : "entered";

  const edit = (fn: () => void) => {
    fn();
    setAskedEmpty(false);
    run.current += 1;
    setResult(null);
  };
  const verify = async () => {
    if (!formatOk) {
      setTouched(true);
      if (!value) setAskedEmpty(true);
      return;
    }
    if (!lookup) return;
    const ticket = ++run.current;
    setResult({ state: "checking" });
    let r: LookupResult;
    try {
      r = await lookup(value, config.server ? server : undefined);
    } catch {
      r = { status: "error" };
    }
    // A newer edit or check started meanwhile: this answer belongs to another ID, so drop it.
    if (ticket !== run.current) return;
    setResult(r.status === "found" ? { state: "found", name: r.name } : { state: r.status });
  };

  const foundName = result?.name;
  useEffect(() => {
    onChange?.({ state, value, server, name: foundName });
  }, [onChange, state, value, server, foundName]);

  const invalid = state === "invalid" || state === "notfound";
  const msg =
    state === "invalid"
      ? { error: !value ? (texts.required ?? texts.invalid) : texts.invalid }
      : state === "notfound"
        ? { error: texts.notFound }
        : state === "unavailable" || state === "error"
          ? {
              warning: (
                <>
                  {state === "error" ? (texts.error ?? texts.unavailable) : texts.unavailable}{" "}
                  <button type="button" className="ds-inline-link" onClick={() => void verify()}>
                    {texts.retry}
                  </button>
                </>
              ),
            }
          : state === "checking"
            ? { helper: texts.checking }
            : state === "ready" && !config.lookup && texts.formatOk
              ? { formatOk: texts.formatOk }
              : state === "found"
                ? {}
                : { helper: texts.helper };

  const helpId = `${id}-help`;
  return (
    <div className={cn("ds-field", className)} role="group" aria-labelledby={`${id}-l`}>
      <div className="ds-field__head">
        <label id={`${id}-l`} htmlFor={id} className="ds-label">
          {texts.label}
        </label>
        <span className="ds-field__action">
          {helpAction ?? (
            <button type="button" className="ds-link-btn" aria-expanded={helpOpen} aria-controls={helpId} onClick={() => setHelpOpen((o) => !o)}>
              {texts.help.label}
              <ChevronDown aria-hidden="true" style={{ transform: helpOpen ? "rotate(180deg)" : undefined }} />
            </button>
          )}
        </span>
      </div>
      {helpAction ? null : (
        <div id={helpId} className="ds-help-pop" hidden={!helpOpen}>
          <strong>{texts.help.title}</strong>
          <ol>
            {texts.help.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      )}

      <div className="ds-idrow">
        <div className="ds-control" {...surface({ invalid })}>
          <input
            id={id}
            className="ds-input t-code"
            dir="ltr"
            type="text"
            inputMode={config.charset === "numeric" ? "numeric" : "text"}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={config.maxLength}
            placeholder={texts.placeholder}
            value={value}
            aria-invalid={invalid || undefined}
            aria-describedby={`${id}-msg`}
            onChange={(e) => edit(() => setValue(clean(e.target.value, config.charset, config.maxLength)))}
            onBlur={() => value && setTouched(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && config.lookup) {
                e.preventDefault();
                void verify();
              }
            }}
          />
        </div>
        {config.server ? (
          <div className="ds-control ds-idrow__server" {...surface({ invalid: touched && !!server && !serverOk })}>
            <input
              className="ds-input t-code"
              dir="ltr"
              inputMode="numeric"
              autoComplete="off"
              maxLength={config.server.maxLength}
              placeholder={texts.serverPlaceholder}
              aria-label={texts.serverLabel}
              aria-describedby={`${id}-msg`}
              value={server}
              onChange={(e) => {
                const max = config.server?.maxLength ?? 8;
                edit(() => setServer(clean(e.target.value, "numeric", max)));
              }}
            />
          </div>
        ) : null}
        {config.lookup ? (
          <Button variant="secondary" size="lg" loading={state === "checking"} disabled={state === "found"} onClick={() => void verify()}>
            {texts.verify}
          </Button>
        ) : null}
      </div>

      {state === "found" && result?.name ? (
        <div className="ds-result" role="status">
          <CheckCircle2 aria-hidden="true" />
          <span className="ds-result__text">
            <span className="ds-result__title">{texts.found}</span>
            <bdi className="ds-result__name" dir="auto">
              {result.name}
            </bdi>
          </span>
        </div>
      ) : null}
      <FieldMessage id={`${id}-msg`} {...msg} live />
    </div>
  );
}
