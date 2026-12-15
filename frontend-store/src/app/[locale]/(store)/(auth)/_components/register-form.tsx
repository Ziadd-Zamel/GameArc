"use client"

import * as React from "react"
import { ArrowRightIcon, MailCheckIcon } from "lucide-react"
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
 *  1. Details: name, email, Egyptian mobile, password (8+). POST /auth/register/send-otp checks them and emails a 6-digit
 *     code (and texts one too when the store asks for it: otpRequired). Nothing is created yet.
 *  2. Codes: the emailed 6 digits (plus the SMS ones when asked), a resend once resendInSeconds has passed, and a way back
 *     to fix the details. POST /auth/register creates the account (email verified) and signs in, then back to ?next= or home.
 * An email or phone that already has an account (409 ACCOUNT_EXISTS) gets links to log in or reset the password.
 */
type Details = { name: string; email: string; phone: string; password: string }
type Errors = Partial<Record<keyof Details | "emailCode" | "otp", CheckKey | null>>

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
  const [emailCode, setEmailCode] = React.useState("")
  const [otp, setOtp] = React.useState("")
  const [smsToo, setSmsToo] = React.useState(false)
  const [errors, setErrors] = React.useState<Errors>({})
  const [resendAt, setResendAt] = React.useState(0)
  const secondsLeft = useSecondsLeft(resendAt)

  const set = (key: keyof Details) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setDetails((d) => ({ ...d, [key]: e.target.value }))
    setErrors((x) => ({ ...x, [key]: null }))
  }
  const done = () => router.replace(next ?? "/")
  const payload = () => ({ name: details.name.trim(), email: details.email.trim(), phone: details.phone, password: details.password })

  const codesSent = (sent: RegisterOtpSent) => {
    setSmsToo(sent.otpRequired)
    setResendAt(Date.now() + Math.max(sent.emailCode.resendInSeconds, sent.otpRequired ? sent.resendInSeconds : 0) * 1000)
  }

  // Step 1: check, then ask the API to email the code (and text one when the store wants it)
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
    sendOtp.mutate(
      { ...payload(), locale },
      {
        onSuccess: (sent) => {
          setEmailCode("")
          setOtp("")
          setErrors({})
          codesSent(sent)
          setStep("code")
        },
      }
    )
  }

  // Step 2: the emailed code (and the SMS one when asked)
  const submitCode = (e: React.FormEvent) => {
    e.preventDefault()
    const found: Errors = { emailCode: checkCode(emailCode), otp: smsToo ? checkCode(otp) : null }
    setErrors(found)
    if (found.emailCode || found.otp) return
    register.mutate({ ...payload(), emailCode, ...(smsToo ? { otp } : {}) }, { onSuccess: done })
  }

  const resend = () => {
    register.reset()
    sendOtp.mutate({ ...payload(), locale }, { onSuccess: codesSent })
  }

  // The API's answer, as one line (or the "account exists" box)
  const exists = errorCode === "ACCOUNT_EXISTS"
  const formError = !error || exists ? null : kind === "rate_limited" ? (retry ?? message) : kind === "validation" && step === "details" ? null : message
  const fieldError = (key: keyof Details) => (errors[key] ? t(`errors.${errors[key]}`) : field(key))
  // On the code step a refused register means a wrong, expired or used code
  const codeError = step === "code" && kind === "validation" ? t("errors.wrongCode") : null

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

  const codeField = (id: "emailCode" | "otp", value: string, onChange: (v: string) => void, autoFocus: boolean) => {
    const err = errors[id] ? t(`errors.${errors[id]}`) : null
    return (
      <Field data-invalid={Boolean(err) || undefined}>
        <FieldLabel htmlFor={`register-${id}`}>{t(id === "emailCode" ? "fields.emailCode" : "fields.smsCode")}</FieldLabel>
        <InputOTP
          id={`register-${id}`}
          maxLength={6}
          value={value}
          onChange={(v: string) => {
            onChange(v)
            setErrors((x) => ({ ...x, [id]: null }))
            register.reset()
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus={autoFocus}
          containerClassName="justify-center sm:justify-start"
        >
          <InputOTPGroup>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <InputOTPSlot key={i} index={i} aria-invalid={Boolean(err) || undefined} />
            ))}
          </InputOTPGroup>
        </InputOTP>
        {err ? <FieldError>{err}</FieldError> : null}
      </Field>
    )
  }

  if (step === "code") {
    return (
      <form noValidate onSubmit={submitCode} className="flex flex-col gap-5">
        <div className="flex items-start gap-3 rounded-[18px] bg-accent-subtle p-4 text-[14px] leading-6 text-fg-body">
          <MailCheckIcon aria-hidden className="mt-0.5 size-5 flex-none text-accent-text" />
          <div>
            <p>
              {t("register.emailSent")}{" "}
              <bdi dir="ltr" className="font-bold break-all text-fg-strong">
                {details.email.trim()}
              </bdi>
              {smsToo ? (
                <>
                  {" "}
                  {t("register.smsToo")}{" "}
                  <bdi dir="ltr" className="font-bold text-fg-strong">
                    {details.phone}
                  </bdi>
                </>
              ) : null}
            </p>
            <p className="mt-1 text-[13px] text-fg-muted">{t("register.checkSpam")}</p>
          </div>
        </div>

        <FormMessage show={exists}>{existsBox}</FormMessage>
        <FormMessage show={Boolean(codeError || (formError && kind !== "validation"))}>
          <Alert tone="error" title={codeError ?? formError} />
        </FormMessage>

        {codeField("emailCode", emailCode, setEmailCode, true)}
        {smsToo ? codeField("otp", otp, setOtp, false) : null}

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

      <Button type="submit" size="lg" className="w-full" loading={sendOtp.isPending}>
        {t("register.submit")}
      </Button>
    </form>
  )
}
