"use client"

import * as React from "react"
import { CircleCheckBigIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { PasswordInput } from "@/components/features/auth/password-input"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { useErrorMessage, useResetPassword } from "@/hooks"
import { Link } from "@/i18n/navigation"

import { checkConfirm, checkPassword, type CheckKey } from "./checks"
import FormMessage from "./form-message"

/*
 * Reset password, from the emailed link (?token=; POST /auth/reset-password, through useResetPassword): the new password
 * twice (8+, the same). Every session of the account ends (the API's rule), so the done screen sends the customer to
 * log in. A missing, used or expired link gets a way to ask for a new one.
 */
export default function ResetForm({ token }: { token: string | null }) {
  // Translation
  const t = useTranslations("Store.auth")

  // Request
  const reset = useResetPassword()
  const { message, retry, kind } = useErrorMessage(reset.error)

  // Form state
  const [password, setPassword] = React.useState("")
  const [confirm, setConfirm] = React.useState("")
  const [errors, setErrors] = React.useState<{ password?: CheckKey | null; confirm?: CheckKey | null }>({})

  // The token is in this component now: take it out of the address bar and history
  React.useEffect(() => {
    if (token) window.history.replaceState(window.history.state, "", window.location.pathname)
  }, [token])

  const newLink = (
    <Button asChild size="sm">
      <Link href="/forgot-password">{t("reset.newLink")}</Link>
    </Button>
  )

  // No token in the link
  if (!token) {
    return (
      <Alert tone="warning" title={t("reset.badLinkTitle")} actions={newLink}>
        {t("reset.badLinkText")}
      </Alert>
    )
  }

  if (reset.isSuccess) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-col items-center gap-3 rounded-[22px] bg-surface p-6 text-center ring-1 ring-line-subtle dark:bg-raised">
          <span className="inline-grid size-14 place-items-center rounded-full bg-success-subtle text-teal">
            <CircleCheckBigIcon aria-hidden className="size-7" />
          </span>
          <p className="text-[17px] font-bold text-fg-strong">{t("reset.doneTitle")}</p>
          <p className="text-[14px] leading-6 text-fg-muted">{t("reset.doneText")}</p>
        </div>
        <Button asChild size="lg" className="w-full">
          <Link href="/login">{t("reset.toLogin")}</Link>
        </Button>
      </div>
    )
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const found = { password: checkPassword(password), confirm: checkConfirm(confirm, password) }
    setErrors(found)
    if (found.password || found.confirm) return
    reset.mutate({ token, password })
  }

  // A used or expired link answers 400 (validation); anything else is the store's message
  const badLink = kind === "validation"

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <FormMessage show={Boolean(reset.error)}>
        {badLink ? (
          <Alert tone="warning" title={t("reset.badLinkTitle")} actions={newLink}>
            {t("reset.expiredText")}
          </Alert>
        ) : (
          <Alert tone="error" title={kind === "rate_limited" ? (retry ?? message) : message} />
        )}
      </FormMessage>

      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(errors.password) || undefined}>
          <FieldLabel htmlFor="reset-password">{t("fields.newPassword")}</FieldLabel>
          <PasswordInput
            id="reset-password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setErrors((x) => ({ ...x, password: null }))
            }}
            aria-invalid={Boolean(errors.password) || undefined}
            labels={{ show: t("fields.show"), hide: t("fields.hide") }}
          />
          {errors.password ? <FieldError>{t(`errors.${errors.password}`)}</FieldError> : null}
        </Field>
        <Field data-invalid={Boolean(errors.confirm) || undefined}>
          <FieldLabel htmlFor="reset-confirm">{t("fields.confirmPassword")}</FieldLabel>
          <PasswordInput
            id="reset-confirm"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => {
              setConfirm(e.target.value)
              setErrors((x) => ({ ...x, confirm: null }))
            }}
            aria-invalid={Boolean(errors.confirm) || undefined}
            labels={{ show: t("fields.show"), hide: t("fields.hide") }}
          />
          {errors.confirm ? <FieldError>{t(`errors.${errors.confirm}`)}</FieldError> : null}
        </Field>
      </FieldGroup>

      <Button type="submit" size="lg" className="w-full" loading={reset.isPending}>
        {t("reset.submit")}
      </Button>
    </form>
  )
}
