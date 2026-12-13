"use client";

import { AlertCircle, ArrowLeft, Check, ChevronDown, Eye, EyeOff, Loader2, Search, X } from "lucide-react";
import { Checkbox as CheckboxP, Dialog as DialogP, RadioGroup as RadioP, Select as SelectP, Switch as SwitchP, Tabs as TabsP, ToggleGroup, Tooltip as TooltipP } from "radix-ui";
import { createContext, use, useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/*
 * Candidate components for the design review. One markup, three directions: the class prefix (a-, b-, c-)
 * picks the direction's styling in review.css, and the few places where anatomy differs branch on the kit id.
 * These are review concepts, not store components: the approved direction gets rebuilt as the real UI kit.
 */

export type KitId = "a" | "b" | "c";
const KitContext = createContext<KitId>("a");
export const KitProvider = KitContext.Provider;
export const useKit = () => use(KitContext);

type Force = "hover" | "active" | "focus";

/** Forward arrow: drawn pointing left (Arabic reading direction), turned to point right in English. */
export function Forward({ className }: { className?: string }) {
  return <ArrowLeft aria-hidden="true" className={cn("ga-fwd", className)} />;
}

export function Button({
  variant = "primary",
  size = "md",
  leading,
  trailing,
  accentTrailing,
  loading,
  block,
  force,
  children,
  className,
  ...props
}: Omit<ComponentProps<"button">, "children"> & {
  variant?: "primary" | "secondary" | "outline" | "text" | "danger";
  size?: "sm" | "md" | "lg";
  leading?: ReactNode;
  trailing?: ReactNode;
  /** Trailing icon drawn in the direction's accent (lime on navy) */
  accentTrailing?: ReactNode;
  loading?: boolean;
  block?: boolean;
  force?: Force;
  children: ReactNode;
}) {
  const k = useKit();
  return (
    <button
      type="button"
      data-force={force}
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      className={cn("k-btn", `${k}-btn`, `${k}-btn--${variant}`, size !== "md" && `${k}-btn--${size}`, block && `${k}-btn--block`, className)}
      {...props}
      disabled={props.disabled || loading}
    >
      <span className="k-btn__label">
        {leading}
        <span>{children}</span>
        {trailing}
        {accentTrailing ? <span className="k-btn__accent inline-flex">{accentTrailing}</span> : null}
      </span>
      {loading ? (
        <span className="k-btn__spinner">
          <Loader2 aria-hidden="true" className="ga-spin" />
        </span>
      ) : null}
    </button>
  );
}

export function IconButton({
  label,
  variant = "ghost",
  size = "md",
  force,
  children,
  className,
  ...props
}: ComponentProps<"button"> & { label: string; variant?: "ghost" | "secondary" | "outline"; size?: "sm" | "md"; force?: Force }) {
  const k = useKit();
  return (
    <button
      type="button"
      aria-label={label}
      data-force={force}
      className={cn("k-icon-btn", `${k}-icon-btn`, `${k}-icon-btn--${variant}`, size === "sm" && `${k}-icon-btn--sm`, className)}
      {...props}
    >
      {children}
    </button>
  );
}

function FieldShell({
  id,
  label,
  optional,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  const k = useKit();
  return (
    <div className={`${k}-field`}>
      <label htmlFor={id} className={`${k}-label`}>
        <span>{label}</span>
        {optional ? <span className={`${k}-label__opt`}>{optional}</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-msg`} data-error className={`${k}-hint`}>
          <AlertCircle aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={`${id}-msg`} className={`${k}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type FieldProps = {
  label: string;
  optional?: string;
  hint?: string;
  error?: string;
  leading?: ReactNode;
  prefix?: string;
  force?: "hover" | "focus";
  disabled?: boolean;
  /** Characters typed left to right (email, phone, IDs); aligned with the Arabic label */
  ltr?: boolean;
  /** The whole control reads left to right (a phone number with its country code) */
  ltrControl?: boolean;
} & Omit<ComponentProps<"input">, "prefix">;

export function TextField({ label, optional, hint, error, leading, prefix, force, disabled, ltr, ltrControl, className, ...input }: FieldProps) {
  const k = useKit();
  const id = useId();
  return (
    <FieldShell id={id} label={label} optional={optional} hint={hint} error={error}>
      <div
        dir={ltrControl ? "ltr" : undefined}
        data-force={force}
        data-invalid={error ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn("k-control", `${k}-control`, className)}
      >
        {prefix ? <span className={`${k}-control__prefix`}>{prefix}</span> : null}
        {leading}
        <input
          id={id}
          dir={ltr || ltrControl ? "ltr" : undefined}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          {...input}
        />
      </div>
    </FieldShell>
  );
}

export function SearchField({ label, placeholder, defaultValue = "", clearLabel }: { label: string; placeholder: string; defaultValue?: string; clearLabel: string }) {
  const k = useKit();
  const [value, setValue] = useState(defaultValue);
  return (
    <div role="search" className={cn("k-control", `${k}-control`, `${k}-search`)}>
      <Search aria-hidden="true" />
      <input type="search" aria-label={label} placeholder={placeholder} value={value} onChange={(e) => setValue(e.target.value)} />
      {value ? (
        <IconButton label={clearLabel} size="sm" onClick={() => setValue("")} className="-me-2">
          <X />
        </IconButton>
      ) : k === "c" ? (
        <kbd className="c-kbd">/</kbd>
      ) : null}
    </div>
  );
}

export function PasswordField({
  label,
  hint,
  error,
  defaultValue,
  labels,
  force,
}: {
  label: string;
  hint?: string;
  error?: string;
  defaultValue?: string;
  labels: { show: string; hide: string };
  force?: "focus";
}) {
  const k = useKit();
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <div data-force={force} data-invalid={error ? "" : undefined} className={cn("k-control", `${k}-control`)}>
        <input
          id={id}
          dir="ltr"
          type={shown ? "text" : "password"}
          autoComplete="new-password"
          defaultValue={defaultValue}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
        />
        <button type="button" className={`${k}-reveal`} aria-label={shown ? labels.hide : labels.show} aria-pressed={shown} onClick={() => setShown((v) => !v)}>
          {shown ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      </div>
    </FieldShell>
  );
}

export function Select({
  label,
  placeholder,
  options,
  defaultValue,
  hint,
  error,
  disabled,
}: {
  label: string;
  placeholder: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
}) {
  const k = useKit();
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <SelectP.Root defaultValue={defaultValue} disabled={disabled}>
        <SelectP.Trigger
          id={id}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          data-invalid={error ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          className={cn("k-control", `${k}-control`, `${k}-select-trigger`)}
        >
          <SelectP.Value placeholder={placeholder} />
          <SelectP.Icon asChild>
            <ChevronDown aria-hidden="true" />
          </SelectP.Icon>
        </SelectP.Trigger>
        <SelectP.Portal>
          <SelectP.Content position="popper" sideOffset={6} className={cn("k-menu ga-review", `kit-${k}`, `${k}-menu`)}>
            <SelectP.Viewport>
              {options.map((o) => (
                <SelectP.Item key={o.value} value={o.value} className={cn("k-menu-item", `${k}-menu-item`)}>
                  <SelectP.ItemText>{o.label}</SelectP.ItemText>
                  <SelectP.ItemIndicator>
                    <Check aria-hidden="true" />
                  </SelectP.ItemIndicator>
                </SelectP.Item>
              ))}
            </SelectP.Viewport>
          </SelectP.Content>
        </SelectP.Portal>
      </SelectP.Root>
    </FieldShell>
  );
}

export function Checkbox({
  label,
  description,
  force,
  ...props
}: ComponentProps<typeof CheckboxP.Root> & { label: string; description?: string; force?: Force }) {
  const k = useKit();
  const id = useId();
  return (
    <div className={cn("k-choice", `${k}-choice`)}>
      <CheckboxP.Root id={id} data-force={force} className={cn("k-check", `${k}-check`)} {...props}>
        <CheckboxP.Indicator>
          <Check aria-hidden="true" />
        </CheckboxP.Indicator>
      </CheckboxP.Root>
      <label htmlFor={id} className={`${k}-choice__text`}>
        <span className={`${k}-choice__label`} style={props.disabled ? { color: "var(--ink-dis)" } : undefined}>
          {label}
        </span>
        {description ? <span className={`${k}-choice__desc`}>{description}</span> : null}
      </label>
    </div>
  );
}

export function RadioGroup({
  label,
  options,
  defaultValue,
  disabled,
  force,
  className,
}: {
  label: string;
  options: { value: string; label: string; description?: string; disabled?: boolean }[];
  defaultValue?: string;
  disabled?: boolean;
  force?: { value: string; state: Force };
  className?: string;
}) {
  const k = useKit();
  const id = useId();
  return (
    <RadioP.Root aria-label={label} defaultValue={defaultValue} disabled={disabled} className={cn("flex flex-col gap-3", className)}>
      {options.map((o) => (
        <div key={o.value} className={cn("k-choice", `${k}-choice`)}>
          <RadioP.Item
            id={`${id}-${o.value}`}
            value={o.value}
            disabled={o.disabled}
            data-force={force?.value === o.value ? force.state : undefined}
            className={cn("k-radio", `${k}-radio`)}
          >
            <RadioP.Indicator className={`${k}-radio-dot`} />
          </RadioP.Item>
          <label htmlFor={`${id}-${o.value}`} className={`${k}-choice__text`}>
            <span className={`${k}-choice__label`} style={o.disabled || disabled ? { color: "var(--ink-dis)" } : undefined}>
              {o.label}
            </span>
            {o.description ? <span className={`${k}-choice__desc`}>{o.description}</span> : null}
          </label>
        </div>
      ))}
    </RadioP.Root>
  );
}

export function Switch({
  label,
  description,
  force,
  ...props
}: ComponentProps<typeof SwitchP.Root> & { label: string; description?: string; force?: Force }) {
  const k = useKit();
  const id = useId();
  return (
    <div className={cn("k-choice justify-between", `${k}-choice`)}>
      <label htmlFor={id} className={`${k}-choice__text`}>
        <span className={`${k}-choice__label`} style={props.disabled ? { color: "var(--ink-dis)" } : undefined}>
          {label}
        </span>
        {description ? <span className={`${k}-choice__desc`}>{description}</span> : null}
      </label>
      <SwitchP.Root id={id} data-force={force} className={cn("k-switch", `${k}-switch`)} {...props}>
        <SwitchP.Thumb className="k-switch-thumb" />
      </SwitchP.Root>
    </div>
  );
}

export function Tabs({
  items,
  defaultValue,
  label,
  children,
}: {
  items: { value: string; label: string; count?: number }[];
  defaultValue: string;
  label: string;
  children?: (value: string) => ReactNode;
}) {
  const k = useKit();
  return (
    <TabsP.Root defaultValue={defaultValue}>
      <TabsP.List aria-label={label} className={`${k}-tabs`}>
        {items.map((t) => (
          <TabsP.Trigger key={t.value} value={t.value} className={cn("k-tab", `${k}-tab`)}>
            {t.label}
            {t.count !== undefined ? <span className={`${k}-tab__count`}>{t.count}</span> : null}
          </TabsP.Trigger>
        ))}
      </TabsP.List>
      {children
        ? items.map((t) => (
            <TabsP.Content key={t.value} value={t.value} className="outline-none">
              {children(t.value)}
            </TabsP.Content>
          ))
        : null}
    </TabsP.Root>
  );
}

export function Segmented({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
  block,
}: {
  label: string;
  items: { value: string; label: string }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  block?: boolean;
}) {
  const k = useKit();
  const [inner, setInner] = useState(defaultValue ?? items[0].value);
  const current = value ?? inner;
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={current}
      onValueChange={(v) => {
        if (!v) return; // one option always stays selected
        setInner(v);
        onValueChange?.(v);
      }}
      className={cn(`${k}-seg`, block && `${k}-seg--block`)}
    >
      {items.map((i) => (
        <ToggleGroup.Item key={i.value} value={i.value} className={cn("k-seg-item", `${k}-seg-item`)}>
          {i.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

export function Badge({
  tone = "neutral",
  dot,
  onRemove,
  removeLabel,
  children,
}: {
  tone?: "neutral" | "brand" | "success" | "warning" | "danger" | "info";
  dot?: boolean;
  onRemove?: () => void;
  removeLabel?: string;
  children: ReactNode;
}) {
  const k = useKit();
  return (
    <span className={cn(`${k}-badge`, `${k}-badge--${tone}`)}>
      {dot ? <span aria-hidden="true" className={`${k}-badge__dot`} /> : null}
      {children}
      {onRemove ? (
        <button type="button" aria-label={removeLabel} onClick={onRemove}>
          <X aria-hidden="true" />
        </button>
      ) : null}
    </span>
  );
}

/** Basic information card. A: icon above the title. B: icon tile beside the title, dashed footer rule. C: header bar and footer bar. */
export function Card({
  icon,
  title,
  description,
  action,
  footer,
  children,
}: {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}) {
  const k = useKit();
  if (k === "c")
    return (
      <section className="c-card">
        <div className="c-card__head">
          <h3 className="c-card__title">
            {icon}
            {title}
          </h3>
          {action}
        </div>
        <div className="c-card__body">
          {description ? <p className="c-card__desc">{description}</p> : null}
          {children}
        </div>
        {footer ? <div className="c-card__footer">{footer}</div> : null}
      </section>
    );
  if (k === "b")
    return (
      <section className="b-card">
        <div className="b-card__head">
          {icon ? <span className="b-card__icon">{icon}</span> : null}
          <h3 className="b-card__title flex-1">{title}</h3>
          {action}
        </div>
        {description ? <p className="b-card__desc">{description}</p> : null}
        {children}
        {footer ? <div className="b-card__footer">{footer}</div> : null}
      </section>
    );
  return (
    <section className="a-card">
      {icon ? <span className="a-card__icon">{icon}</span> : null}
      <div className="flex items-start justify-between gap-3">
        <h3 className="a-card__title">{title}</h3>
        {action}
      </div>
      {description ? <p className="a-card__desc">{description}</p> : null}
      {children}
      {footer ? <div className="a-card__footer">{footer}</div> : null}
    </section>
  );
}

export function Alert({
  tone = "info",
  icon,
  title,
  children,
  action,
}: {
  tone?: "info" | "success" | "warning" | "danger";
  icon: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  const k = useKit();
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cn(`${k}-alert`, `${k}-alert--${tone}`)}>
      {icon}
      <div className="min-w-0 flex-1">
        <p className={`${k}-alert__title`}>{title}</p>
        {children ? <div className={`${k}-alert__body`}>{children}</div> : null}
        {action ? <div className={`${k}-alert__action`}>{action}</div> : null}
      </div>
    </div>
  );
}

export function Tooltip({ content, children, open }: { content: string; children: ReactNode; open?: boolean }) {
  const k = useKit();
  return (
    <TooltipP.Provider delayDuration={250}>
      <TooltipP.Root open={open}>
        <TooltipP.Trigger asChild>{children}</TooltipP.Trigger>
        <TooltipP.Portal>
          <TooltipP.Content sideOffset={8} className={cn("ga-review", `kit-${k}`, `${k}-tip`)}>
            {content}
            {k === "a" ? <TooltipP.Arrow className="a-tip-arrow" width={12} height={6} /> : null}
          </TooltipP.Content>
        </TooltipP.Portal>
      </TooltipP.Root>
    </TooltipP.Provider>
  );
}

/** Tooltip drawn in place, for showing its look without hovering. */
export function TooltipSample({ children }: { children: string }) {
  const k = useKit();
  return (
    <span className={cn("relative inline-block", `${k}-tip`)}>
      {children}
      {k === "a" ? (
        <svg aria-hidden="true" width="12" height="6" viewBox="0 0 12 6" className="a-tip-arrow absolute -bottom-[5px] left-1/2 -translate-x-1/2">
          <path d="M0 0h12L6 6z" />
        </svg>
      ) : null}
    </span>
  );
}

type DialogContentProps = {
  title: string;
  description: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  actions: ReactNode;
  closeLabel: string;
  /** Inside a real Radix dialog the title and description get their ARIA wiring */
  live?: boolean;
  onClose?: () => void;
};

/** Dialog panel. A: generous, icon tile, actions at the end. B: navy header band. C: header and footer bars. */
export function DialogPanel({ title, description, icon, children, actions, closeLabel, live, onClose }: DialogContentProps) {
  const k = useKit();
  const Title = live ? DialogP.Title : "h3";
  const Desc = live ? DialogP.Description : "p";
  const close = (
    <IconButton label={closeLabel} size="sm" onClick={onClose} className={k === "a" ? "a-dialog__close" : k === "b" ? "b-dialog__close" : undefined}>
      <X />
    </IconButton>
  );
  if (k === "b")
    return (
      <div className="b-dialog">
        <div className="b-dialog__head">
          <Title className="b-dialog__title">{title}</Title>
          {close}
        </div>
        <div className="b-dialog__main">
          <Desc className="b-dialog__desc">{description}</Desc>
          {children ? <div className="b-dialog__body">{children}</div> : null}
          <div className="b-dialog__actions">{actions}</div>
        </div>
      </div>
    );
  if (k === "c")
    return (
      <div className="c-dialog">
        <div className="c-dialog__head">
          <Title className="c-dialog__title">{title}</Title>
          {close}
        </div>
        <div className="c-dialog__main">
          <Desc className="c-dialog__desc">{description}</Desc>
          {children ? <div className="c-dialog__body">{children}</div> : null}
        </div>
        <div className="c-dialog__actions">{actions}</div>
      </div>
    );
  return (
    <div className="a-dialog">
      {close}
      {icon ? <span className="a-dialog__icon">{icon}</span> : null}
      <Title className="a-dialog__title">{title}</Title>
      <Desc className="a-dialog__desc">{description}</Desc>
      {children ? <div className="a-dialog__body">{children}</div> : null}
      <div className="a-dialog__actions">{actions}</div>
    </div>
  );
}

export function Dialog({
  trigger,
  actions,
  ...panel
}: Omit<DialogContentProps, "live" | "onClose" | "actions"> & {
  trigger: ReactNode;
  actions: (close: () => void) => ReactNode;
}) {
  const k = useKit();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <DialogP.Root open={open} onOpenChange={setOpen}>
      <DialogP.Trigger asChild>{trigger}</DialogP.Trigger>
      <DialogP.Portal>
        <DialogP.Overlay className={cn("k-overlay", `${k}-overlay`)} />
        <div className={cn("k-dialog-wrap ga-review", `kit-${k}`)}>
          <DialogP.Content
            asChild
            onOpenAutoFocus={(e) => {
              // A destructive confirmation opens on its safe choice, not on the close icon
              const safe = (e.currentTarget as HTMLElement | null)?.querySelector<HTMLElement>("[data-autofocus]");
              if (safe) {
                e.preventDefault();
                safe.focus();
              }
            }}
          >
            <div className="w-full max-w-fit outline-none">
              <DialogPanel {...panel} live onClose={close} actions={actions(close)} />
            </div>
          </DialogP.Content>
        </div>
      </DialogP.Portal>
    </DialogP.Root>
  );
}

/** Section heading with a directional action. */
export function SectionHeading({ eyebrow, title, subtitle, count, action }: { eyebrow?: string; title: string; subtitle?: string; count?: string; action?: ReactNode }) {
  const k = useKit();
  if (k === "b")
    return (
      <div className="b-section">
        <div>
          {eyebrow ? <p className="b-section__eyebrow">{eyebrow}</p> : null}
          <h2 className="b-section__title">{title}</h2>
          {subtitle ? <p className="b-section__sub">{subtitle}</p> : null}
        </div>
        {action}
      </div>
    );
  if (k === "c")
    return (
      <div className="c-section">
        <div>
          <h2 className="c-section__title">
            {title}
            {count ? <span className="c-section__count">{count}</span> : null}
          </h2>
          {subtitle ? <p className="c-section__sub">{subtitle}</p> : null}
        </div>
        {action}
      </div>
    );
  return (
    <div className="a-section">
      <div>
        <h2 className="a-section__title">{title}</h2>
        {subtitle ? <p className="a-section__sub">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Surface({ children, className }: { children: ReactNode; className?: string }) {
  const k = useKit();
  return <div className={cn(`${k}-surface`, className)}>{children}</div>;
}

export function Divider() {
  const k = useKit();
  return <div role="separator" className={`${k}-divider`} />;
}
