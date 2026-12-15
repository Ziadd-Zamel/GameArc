"use client"

import * as React from "react"
import { ArrowRightIcon, MessageSquareTextIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import { PasswordInput } from "@/components/features/auth/password-input"
import { PhoneInput } from "@/components/features/auth/phone-input"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { useErrorMessage, useRegister, useSendRegisterOtp } from "@/hooks"
import { Link, useRouter } from "@/i18n/navigation"

import { checkCode, checkEmail, checkName, checkPassword, checkPhone, type CheckKey } from "./checks"
import FormMessage from "./form-message"

/*
 * Sign-up (the API's two steps, through useSendRegisterOtp and useRegister):
 *  1. Details: name, email, Egyptian mobile, password (8+). POST /auth/register/send-otp checks them and, when the store
 *     asks for it (otpRequired), texts a 6-digit code; otherwise the account is created straight away.
 *  2. Code (only when asked): the 6 digits, a resend once resendInSeconds has passed, and a way back to fix the details.
 * The account is created and signed in at once (POST /auth/register), then back to ?next= or home.
 * An email or phone that already has an account (409 ACCOUNT_EXISTS) gets links to log in or reset the password.
 */
type Details = { name: string; email: string; phone: string; password: string }
type Errors = Partial<Record<keyof Details | "code", CheckKey | null>>

/** Seconds left until `until` (a timestamp), counting down each second */
function useSecondsLeft(until: number) {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    if (until <= Date.now()) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [until])
  return Math.max(0, Math.ceil((until - now) / 1000))
}

export default function RegisterForm({ next }: { next: string | null }) {
  // Translation
  const t = useTranslations("Store.auth")
  const locale = useLocale() as Locale

  // Sign-up
  const sendOtp = useSendRegisterOtp()
  const register = useRegister()
  const router = useRouter()
  const error = register.error ?? sendOtp.error
  const { message, field, retry, kind, code: errorCode } = useErrorMessage(error)

  // Form state
  const [step, setStep] = React.useState<"details" | "code">("details")
  const [details, setDetails] = React.useState<Details>({ name: "", email: "", phone: "", password: "" })
  const [otp, setOtp] = React.useState("")
  const [errors, setErrors] = React.useState<Errors>({})
  const [resendAt, setResendAt] = React.useState(0)
  const secondsLeft = useSecondsLeft(resendAt)

  const set = (key: keyof Details) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setDetails((d) => ({ ...d, [key]: e.target.value }))
    setErrors((x) => ({ ...x, [key]: null }))
  }
  const done = () => router.replace(next ?? "/")
  const payload = () => ({ name: details.name.trim(), email: details.email.trim(), phone: details.phone, password: details.password })

  // Step 1: check, then ask the API (it texts the code when the store wants one)
  const submitDetails = (e: React.FormEvent) => {
    e.preventDefault()
    const found: Errors = {
      name: checkName(details.name),
      email: checkEmail(details.email),
      phone: checkPhone(details.phone),
      password: checkPassword(details.password),
    }
    setErrors(found)
    if (Object.values(found).some(Boolean)) return
    register.reset()
    sendOtp.mutate(payload(), {
      onSuccess: (sent) => {
        if (sent.otpRequired) {
          setOtp("")
          setResendAt(Date.now() + sent.resendInSeconds * 1000)
          setStep("code")
        } else {
          register.mutate({ ...payload(), locale }, { onSuccess: done })
        }
      },
    })
  }

  // Step 2: the code from the SMS
  const submitCode = (e: React.FormEvent) => {
    e.preventDefault()
    const found = checkCode(otp)
    setErrors({ code: found })
    if (found) return
    register.mutate({ ...payload(), otp, locale }, { onSuccess: done })
  }

  const resend = () => {
    register.reset()
    sendOtp.mutate(payload(), {
      onSuccess: (sent) => {
        if (sent.otpRequired) setResendAt(Date.now() + sent.resendInSeconds * 1000)
      },
    })
  }

  // The API's answer, as one line (or the "account exists" box)
  const exists = errorCode === "ACCOUNT_EXISTS"
  const formError = !error || exists ? null : kind === "rate_limited" ? (retry ?? message) : kind === "validation" && step === "details" ? null : message
  const fieldError = (key: keyof Details | "code") =>
    errors[key] ? t(`errors.${errors[key]}`) : key === "code" ? (kind === "validation" ? message : null) : field(key === "phone" ? "phone" : key)

  const existsBox = exists ? (
    <Alert
      tone="warning"
      title={t("register.existsTitle")}
      actions={
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}>{t("register.existsLogin")}</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/forgot-password">{t("register.existsForgot")}</Link>
          </Button>
        </div>
      }
    >
      {t("register.existsText")}
    </Alert>
  ) : null

  if (step === "code") {
    return (
      <form noValidate onSubmit={submitCode} className="flex flex-col gap-5">
        <div className="flex items-start gap-3 rounded-[18px] bg-accent-subtle p-4 text-[14px] leading-6 text-fg-body">
          <MessageSquareTextIcon aria-hidden className="mt-0.5 size-5 flex-none text-accent-text" />
          <p>
            {t("register.codeSent")}{" "}
            <bdi dir="ltr" className="font-bold text-fg-strong">
              {details.phone}
            </bdi>
          </p>
        </div>

        <FormMessage show={exists}>{existsBox}</FormMessage>
        <FormMessage show={Boolean(formError && kind !== "validation")}>
          <Alert tone="error" title={formError} />
        </FormMessage>

        <Field data-invalid={Boolean(fieldError("code")) || undefined}>
          <FieldLabel htmlFor="register-code">{t("fields.code")}</FieldLabel>
          <InputOTP
            id="register-code"
            maxLength={6}
            value={otp}
            onChange={(v: string) => {
              setOtp(v)
              setErrors({})
            }}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            containerClassName="justify-center sm:justify-start"
          >
            <InputOTPGroup>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <InputOTPSlot key={i} index={i} aria-invalid={Boolean(fieldError("code")) || undefined} />
              ))}
            </InputOTPGroup>
          </InputOTP>
          {fieldError("code") ? <FieldError>{fieldError("code")}</FieldError> : null}
        </Field>

        <Button type="submit" size="lg" className="w-full" loading={register.isPending}>
          {t("register.create")}
        </Button>

        <div className="flex flex-wrap items-center justify-between gap-3 text-[14px]">
          <button
            type="button"
            onClick={() => {
              setStep("details")
              register.reset()
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 font-bold text-fg-body hover:text-fg-strong"
          >
            <ArrowRightIcon aria-hidden className="size-4 ltr:rotate-180" />
            {t("register.changeDetails")}
          </button>
          {secondsLeft > 0 ? (
            <span className="text-fg-muted">{t("register.resendIn", { s: secondsLeft })}</span>
          ) : (
            <button
              type="button"
              onClick={resend}
              disabled={sendOtp.isPending}
              className="cursor-pointer font-bold text-accent-text hover:underline disabled:opacity-60"
            >
              {t("register.resend")}
            </button>
          )}
        </div>
      </form>
    )
  }

  return (
    <form noValidate onSubmit={submitDetails} className="flex flex-col gap-5">
      <FormMessage show={exists}>{existsBox}</FormMessage>
      <FormMessage show={Boolean(formError)}>
        <Alert tone="error" title={formError} />
      </FormMessage>

      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(fieldError("name")) || undefined}>
          <FieldLabel htmlFor="register-name">{t("fields.name")}</FieldLabel>
          <Input id="register-name" autoComplete="name" value={details.name} onChange={set("name")} aria-invalid={Boolean(fieldError("name")) || undefined} />
          {fieldError("name") ? <FieldError>{fieldError("name")}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(fieldError("email")) || undefined}>
          <FieldLabel htmlFor="register-email">{t("fields.email")}</FieldLabel>
          <Input
            id="register-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            dir="ltr"
            placeholder="name@example.com"
            value={details.email}
            onChange={set("email")}
            aria-invalid={Boolean(fieldError("email")) || undefined}
          />
          {fieldError("email") ? <FieldError>{fieldError("email")}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(fieldError("phone")) || undefined}>
          <FieldLabel htmlFor="register-phone">{t("fields.phone")}</FieldLabel>
          <PhoneInput
            id="register-phone"
            dialLabel={t("fields.dial")}
            placeholder="01012345678"
            value={details.phone}
            onChange={set("phone")}
            aria-invalid={Boolean(fieldError("phone")) || undefined}
          />
          {fieldError("phone") ? <FieldError>{fieldError("phone")}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(fieldError("password")) || undefined}>
          <FieldLabel htmlFor="register-password">{t("fields.password")}</FieldLabel>
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            value={details.password}
            onChange={set("password")}
            aria-invalid={Boolean(fieldError("password")) || undefined}
            labels={{ show: t("fields.show"), hide: t("fields.hide") }}
          />
          {fieldError("password") ? <FieldError>{fieldError("password")}</FieldError> : null}
        </Field>
      </FieldGroup>

      <p className="text-[12.5px] leading-6 text-fg-muted sm:text-[13px]">
        {t.rich("register.agree", {
          terms: (chunks) => (
            <Link href="/terms" className="font-bold text-accent-text no-underline hover:underline">
              {chunks}
            </Link>
          ),
          privacy: (chunks) => (
            <Link href="/privacy" className="font-bold text-accent-text no-underline hover:underline">
              {chunks}
            </Link>
          ),
        })}
      </p>

      <Button type="submit" size="lg" className="w-full" loading={sendOtp.isPending || register.isPending}>
        {t("register.submit")}
      </Button>
    </form>
  )
}
