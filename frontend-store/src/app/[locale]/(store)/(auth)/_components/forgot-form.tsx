"use client"

import * as React from "react"
import { MailCheckIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { useErrorMessage, useForgotPassword } from "@/hooks"
import { Link } from "@/i18n/navigation"

import { checkEmail, type CheckKey } from "./checks"
import FormMessage from "./form-message"

/*
 * Forgot password (POST /auth/forgot-password, through useForgotPassword): the email, then a "check your email" screen.
 * The API answers the same whether the account exists or not (so accounts can't be discovered), so the screen says
 * "if an account uses this email". Send again after a minute; back to log in.
 */
const RESEND_SECONDS = 60

export default function ForgotForm() {
  // Translation
  const t = useTranslations("Store.auth")
  const locale = useLocale() as Locale

  // Request
  const forgot = useForgotPassword()
  const { message, retry, kind } = useErrorMessage(forgot.error)

  // Form state
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState<CheckKey | null>(null)
  const [sentTo, setSentTo] = React.useState<string | null>(null)
  const [wait, setWait] = React.useState(0)

  React.useEffect(() => {
    if (wait <= 0) return
    const id = window.setTimeout(() => setWait((w) => w - 1), 1000)
    return () => window.clearTimeout(id)
  }, [wait])

  const send = (address: string) =>
    forgot.mutate(
      { email: address, locale },
      {
        onSuccess: () => {
          setSentTo(address)
          setWait(RESEND_SECONDS)
        },
      }
    )

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const found = checkEmail(email)
    setError(found)
    if (!found) send(email.trim())
  }

  const formError = !forgot.error ? null : kind === "rate_limited" ? (retry ?? message) : message

  if (sentTo) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-col items-center gap-3 rounded-[22px] bg-surface p-6 text-center ring-1 ring-line-subtle dark:bg-raised">
          <span className="inline-grid size-14 place-items-center rounded-full bg-success-subtle text-teal">
            <MailCheckIcon aria-hidden className="size-7" />
          </span>
          <p className="text-[17px] font-bold text-fg-strong">{t("forgot.sentTitle")}</p>
          <p className="text-[14px] leading-6 text-fg-muted">
            {t("forgot.sentText")}{" "}
            <bdi dir="ltr" className="mt-1 block font-bold break-all text-fg-strong">
              {sentTo}
            </bdi>
          </p>
          <p className="text-[13px] leading-6 text-fg-muted">{t("forgot.sentHint")}</p>
        </div>
        <FormMessage show={Boolean(formError)}>
          <Alert tone="error" title={formError} />
        </FormMessage>
        <div className="flex flex-wrap items-center justify-between gap-3 text-[14px]">
          <button
            type="button"
            onClick={() => {
              setSentTo(null)
              forgot.reset()
            }}
            className="cursor-pointer font-bold text-fg-body hover:text-fg-strong"
          >
            {t("forgot.otherEmail")}
          </button>
          {wait > 0 ? (
            <span className="text-fg-muted">{t("register.resendIn", { s: wait })}</span>
          ) : (
            <button
              type="button"
              onClick={() => send(sentTo)}
              disabled={forgot.isPending}
              className="cursor-pointer font-bold text-accent-text hover:underline disabled:opacity-60"
            >
              {t("forgot.resend")}
            </button>
          )}
        </div>
        <Button asChild variant="outline" size="lg" className="w-full">
          <Link href="/login">{t("forgot.backToLogin")}</Link>
        </Button>
      </div>
    )
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <FormMessage show={Boolean(formError)}>
        <Alert tone="error" title={formError} />
      </FormMessage>
      <Field data-invalid={Boolean(error) || undefined}>
        <FieldLabel htmlFor="forgot-email">{t("fields.email")}</FieldLabel>
        <Input
          id="forgot-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          dir="ltr"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setError(null)
          }}
          aria-invalid={Boolean(error) || undefined}
        />
        {error ? <FieldError>{t(`errors.${error}`)}</FieldError> : null}
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={forgot.isPending}>
        {t("forgot.submit")}
      </Button>
    </form>
  )
}
