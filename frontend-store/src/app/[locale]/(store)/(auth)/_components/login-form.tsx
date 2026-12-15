"use client"

import * as React from "react"
import { useTranslations } from "next-intl"

import { PasswordInput } from "@/components/features/auth/password-input"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { useErrorMessage, useLogin } from "@/hooks"
import { Link, useRouter } from "@/i18n/navigation"

import { checkEmail, checkPasswordFilled, type CheckKey } from "./checks"
import FormMessage from "./form-message"

/*
 * Login with email and password (POST /auth/login, through useLogin: the session is stored as cookies on the server).
 *  - Checked in the browser first (email shape, password filled); each field shows its own message.
 *  - A wrong email or password (401) and a blocked account (403) get their own clear lines; a rate limit says when
 *    to try again; anything else shows the store's error message.
 *  - "Forgot your password?" sits beside the password label. Signed in: back to ?next= or home.
 */
export default function LoginForm({ next }: { next: string | null }) {
  // Translation
  const t = useTranslations("Store.auth")

  // Login
  const login = useLogin()
  const router = useRouter()
  const { message, field, retry, kind } = useErrorMessage(login.error)

  // Form state
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [errors, setErrors] = React.useState<{ email?: CheckKey | null; password?: CheckKey | null }>({})

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const found = { email: checkEmail(email), password: checkPasswordFilled(password) }
    setErrors(found)
    if (found.email || found.password) return
    login.mutate({ email: email.trim(), password }, { onSuccess: () => router.replace(next ?? "/") })
  }

  // The form's own line for the API's answer
  const formError = !login.error
    ? null
    : kind === "unauthorized"
      ? t("errors.wrongLogin")
      : kind === "forbidden"
        ? t("errors.blocked")
        : kind === "rate_limited"
          ? (retry ?? message)
          : message

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <FormMessage show={Boolean(formError)}>
        <Alert tone="error" title={formError} />
      </FormMessage>

      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(errors.email || field("email")) || undefined}>
          <FieldLabel htmlFor="login-email">{t("fields.email")}</FieldLabel>
          <Input
            id="login-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            dir="ltr"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setErrors((x) => ({ ...x, email: null }))
            }}
            aria-invalid={Boolean(errors.email || field("email")) || undefined}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            placeholder="name@example.com"
          />
          {errors.email ? (
            <FieldError id="login-email-error">{t(`errors.${errors.email}`)}</FieldError>
          ) : field("email") ? (
            <FieldError>{field("email")}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors.password) || undefined}>
          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor="login-password">{t("fields.password")}</FieldLabel>
            <Link href="/forgot-password" className="text-[13px] font-bold text-accent-text no-underline hover:underline">
              {t("login.forgot")}
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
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
      </FieldGroup>

      <Button type="submit" size="lg" className="w-full" loading={login.isPending}>
        {t("login.submit")}
      </Button>
    </form>
  )
}
