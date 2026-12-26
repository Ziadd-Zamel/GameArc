"use client";

import * as React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, ChevronDown, PencilIcon } from "lucide-react";
import { cn } from "cn";

import { AccountCard } from "@/components/features/product/account-card";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InlineLoading } from "@/components/ui/spinner";
import { latinDigits } from "@/lib/utils/latin-digits";

/** Per-game configuration: validation and lookup come from the game, never from one global rule. */
type GameIdConfig = {
  /** "numeric" keeps digits only (leading zeros kept); "text" allows letters, digits and symbols. */
  charset: "numeric" | "text";
  pattern: RegExp;
  maxLength: number;
  /** Whether the game offers an account lookup. The ID is then checked by itself, a moment after it is typed. */
  lookup: boolean;
  /** Something the lookup needs (the server) is still missing: nothing is asked until it is there */
  waiting?: boolean;
  /** Optional second field (Server / Zone ID). */
  server?: { pattern: RegExp; maxLength: number };
};

/**
 * "unavailable": the lookup is down now. "error": the request failed. "unsupported": the game has no lookup (the page
 * then turns config.lookup off). "note": not asked yet, the message says why. None of them marks the ID invalid.
 */
type LookupResult =
  | { status: "found"; name: string }
  | { status: "notfound" }
  | { status: "unavailable" }
  | { status: "unsupported" }
  | { status: "note"; message: string }
  | { status: "error" };
type GameIdState =
  | "empty"
  | "entered"
  | "invalid"
  | "ready"
  | "checking"
  | "found"
  | "notfound"
  | "unavailable"
  | "error"
  | "note";
type ResultState = {
  state: "checking" | "found" | "notfound" | "unavailable" | "error" | "note";
  name?: string;
  message?: string;
};
const RESULT_STATES = ["checking", "found", "notfound", "unavailable", "error"];

type GameIdTexts = {
  label: string;
  serverLabel?: string;
  placeholder: string;
  serverPlaceholder?: string;
  helper: React.ReactNode;
  invalid: string;
  required?: string;
  checking: string;
  found: string;
  /** The found account's card: "Account name", "ID" and the edit button's name */
  accountName: string;
  accountId: string;
  edit: string;
  notFound: string;
  unavailable: string;
  error?: string;
  retry: string;
  formatOk?: string;
  help: { label: string; title: string; steps: string[] };
};

/** How long typing must stop before the ID is checked */
const PAUSE_MS = 1000;

const clean = (v: string, charset: GameIdConfig["charset"], max: number) => {
  const a = latinDigits(v).trim();
  return (charset === "numeric" ? a.replace(/\D/g, "") : a.replace(/\s/g, "")).slice(0, max);
};

/**
 * Game account ID: label + help link · field (and server field) · one message line. The ID is checked by itself, once,
 * when typing stops or the field is left; "Try again" shows only when the check failed. Once the account is found, its
 * card (name, ID, edit) takes the place of all of it; edit brings the field back with the ID in it.
 * empty → entered → ready → checking → found | notfound | unavailable; invalid after leaving the field. Any edit
 * clears the previous result.
 */
function GameIdField({
  texts,
  config,
  lookup,
  defaultValue = "",
  defaultServer = "",
  defaultFound,
  demo,
  onChange,
  error,
  className,
}: {
  texts: GameIdTexts;
  /** What the page found wrong when the customer went on: marks the field until it is edited */
  error?: string | null;
  config: GameIdConfig;
  /** On review pages this is simulated; no provider is contacted. */
  lookup?: (id: string, server?: string) => Promise<LookupResult>;
  defaultValue?: string;
  defaultServer?: string;
  /** The default ID was already checked and found, under this name */
  defaultFound?: string;
  /** Review only: start in this state. */
  demo?: { state: GameIdState; name?: string };
  onChange?: (info: { state: GameIdState; value: string; server: string; name?: string }) => void;
  className?: string;
}) {
  const id = React.useId();
  const [value, setValue] = React.useState(defaultValue);
  const [server, setServer] = React.useState(defaultServer);
  const [touched, setTouched] = React.useState(demo?.state === "invalid");
  const [askedEmpty, setAskedEmpty] = React.useState(false);
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [result, setResult] = React.useState<ResultState | null>(
    demo && RESULT_STATES.includes(demo.state)
      ? { state: demo.state as ResultState["state"], name: demo.name }
      : defaultFound
        ? { state: "found", name: defaultFound }
        : null,
  );
  const run = React.useRef(0);
  const asked = React.useRef<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  // The card replaces the field while it is being typed in: the cursor goes to the card's button, not nowhere
  const [typing, setTyping] = React.useState(false);
  // Back from the account card: the cursor goes to the field
  const [editing, setEditing] = React.useState(false);

  const idOk = config.pattern.test(value);
  const serverOk = !config.server || config.server.pattern.test(server);
  const formatOk = idOk && serverOk;
  const state: GameIdState = result
    ? result.state
    : !value
      ? askedEmpty
        ? "invalid"
        : "empty"
      : formatOk
        ? "ready"
        : touched
          ? "invalid"
          : "entered";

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
    asked.current = `${value}|${server}`;
    const ticket = ++run.current;
    setResult({ state: "checking" });
    let r: LookupResult;
    try {
      r = await lookup(value, config.server ? server : undefined);
    } catch {
      r = { status: "error" };
    }
    if (ticket !== run.current) return;
    setTyping(document.activeElement === inputRef.current);
    if (r.status === "unsupported") return setResult(null);
    if (r.status === "note") return setResult({ state: "note", message: r.message });
    setResult(r.status === "found" ? { state: "found", name: r.name } : { state: r.status });
  };

  // By itself, and never twice for the same ID: a failed check is asked again only by the customer
  const canAsk = state === "ready" && config.lookup && !config.waiting;
  const auto = () => {
    if (canAsk && asked.current !== `${value}|${server}`) void verify();
  };
  const latestAuto = React.useRef(auto);
  React.useLayoutEffect(() => {
    latestAuto.current = auto;
  });
  React.useEffect(() => {
    if (!canAsk) return;
    const timer = setTimeout(() => latestAuto.current(), PAUSE_MS);
    return () => clearTimeout(timer);
  }, [canAsk, value, server]);

  const foundName = result?.name;
  // Before the next tap is handled: Buy pressed right after the last digit must never send a shorter ID
  React.useLayoutEffect(() => {
    onChange?.({ state, value, server, name: foundName });
  }, [onChange, state, value, server, foundName]);

  const invalid = state === "invalid" || Boolean(error);
  const msgId = `${id}-msg`;
  const helpId = `${id}-help`;
  /* IDs are typed left to right; while empty the box follows the page, so an Arabic placeholder reads correctly. */
  const code = "tracking-[0.04em] tabular-nums";

  let message: React.ReactNode = null;
  if (invalid) {
    message = (
      <FieldError id={msgId}>
        <AlertCircle aria-hidden />
        <span>{error ?? (!value ? (texts.required ?? texts.invalid) : texts.invalid)}</span>
      </FieldError>
    );
  } else if (state === "notfound") {
    message = (
      <FieldDescription id={msgId} data-tone="warning" role="status">
        <AlertTriangle aria-hidden />
        <span>{texts.notFound}</span>
      </FieldDescription>
    );
  } else if (state === "note" || state === "unavailable" || state === "error") {
    message = (
      <FieldDescription id={msgId} data-tone="warning" role="status">
        <AlertTriangle aria-hidden />
        <span>
          {state === "note"
            ? result?.message
            : state === "error"
              ? (texts.error ?? texts.unavailable)
              : texts.unavailable}{" "}
          {config.waiting ? null : (
            <button
              type="button"
              className="font-semibold text-accent-text underline underline-offset-3"
              onClick={() => void verify()}
            >
              {texts.retry}
            </button>
          )}
        </span>
      </FieldDescription>
    );
  } else if (state === "ready" && !config.lookup && texts.formatOk) {
    message = (
      <FieldDescription id={msgId} data-tone="ok">
        <CheckCircle2 aria-hidden />
        <span>{texts.formatOk}</span>
      </FieldDescription>
    );
  } else {
    message = (
      <FieldDescription id={msgId} role={state === "checking" || !config.lookup ? "status" : undefined}>
        {state === "checking" ? <InlineLoading>{texts.checking}</InlineLoading> : texts.helper}
      </FieldDescription>
    );
  }

  if (state === "found")
    return (
      <div role="status" aria-label={texts.label} className={className}>
        <AccountCard
          name={foundName}
          title={texts.found}
          id={config.server && server ? `${value} (${server})` : value}
          texts={texts}
          className="shadow-sm"
          action={
            <Button
              variant="ghost"
              size="icon"
              aria-label={texts.edit}
              autoFocus={typing}
              onClick={() => edit(() => setEditing(true))}
            >
              <PencilIcon aria-hidden />
            </Button>
          }
        />
      </div>
    );

  return (
    <Field className={className} role="group" aria-labelledby={`${id}-l`}>
      <div className="flex items-baseline justify-between gap-3">
        <FieldLabel id={`${id}-l`} htmlFor={id}>
          {texts.label}
        </FieldLabel>
        <button
          type="button"
          aria-expanded={helpOpen}
          aria-controls={helpId}
          onClick={() => setHelpOpen((o) => !o)}
          className="inline-flex flex-none items-center gap-1 rounded-[4px] py-0.5 text-[13px] font-semibold text-accent-text outline-none hover:underline hover:underline-offset-3 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          {texts.help.label}
          <ChevronDown
            aria-hidden
            className={cn("size-[15px] stroke-[2.25] transition-transform", helpOpen && "rotate-180")}
          />
        </button>
      </div>
      <div
        id={helpId}
        hidden={!helpOpen}
        className="mb-1 rounded-[12px] bg-surface px-3.5 py-3 text-[13.5px] leading-[1.7] text-fg-body"
      >
        <strong className="text-fg-strong">{texts.help.title}</strong>
        <ol className="mt-1 list-decimal ps-5">
          {texts.help.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>

      <div className="flex items-center gap-2">
        <Input
          ref={inputRef}
          id={id}
          autoFocus={editing}
          className={cn(code, "min-w-0 flex-1")}
          dir={value ? "ltr" : "auto"}
          type="text"
          inputMode={config.charset === "numeric" ? "numeric" : "text"}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={config.maxLength}
          placeholder={texts.placeholder}
          value={value}
          aria-invalid={invalid || undefined}
          aria-describedby={msgId}
          onChange={(e) => edit(() => setValue(clean(e.target.value, config.charset, config.maxLength)))}
          onBlur={() => {
            if (!value) return;
            setTouched(true);
            auto();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && config.lookup) {
              e.preventDefault();
              void verify();
            }
          }}
        />
        {config.server ? (
          <Input
            className={cn(code, "flex-[0_0_34%]")}
            dir={server ? "ltr" : "auto"}
            inputMode="numeric"
            autoComplete="off"
            maxLength={config.server.maxLength}
            placeholder={texts.serverPlaceholder}
            aria-label={texts.serverLabel}
            aria-describedby={msgId}
            aria-invalid={(touched && !!server && !serverOk) || undefined}
            value={server}
            onChange={(e) => {
              const max = config.server?.maxLength ?? 8;
              edit(() => setServer(clean(e.target.value, "numeric", max)));
            }}
          />
        ) : null}
      </div>
      {message}
    </Field>
  );
}

export { GameIdField, latinDigits };
export type { GameIdConfig, GameIdState, GameIdTexts, LookupResult };
