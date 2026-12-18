"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";

import { PasswordInput } from "@/components/features/auth/password-input";
import { PhoneInput } from "@/components/features/auth/phone-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { toast } from "@/components/ui/sonner";
import { useErrorMessage, useErrorToast, useRegister, useSendRegisterOtp } from "@/hooks";
import { Link, useRouter } from "@/i18n/navigation";
import { isServiceError } from "@/lib/errors/service-error";

import { checkEmail, checkName, checkPassword, checkPhone, type CheckKey } from "./checks";
import CodeDialog from "./code-dialog";

/*
 * Sign-up (the API's two steps, through useSendRegisterOtp and useRegister):
 *  1. Details: name, email, Egyptian mobile, password (8+, letters and numbers). POST /auth/register/send-otp checks
 *     them and emails a 6-digit code (and texts one too when the store asks for it: otpRequired). Nothing is created yet.
 *  2. The code(s), in CodeDialog over the form (everything typed stays behind it). POST /auth/register creates the
 *     account (email verified) and signs in, then a toast and back to ?next= or home. A wrong code keeps the dialog
 *     open; "Edit email" closes it and puts the cursor in the email field; any other refusal closes it.
 * Every answer of the API is a toast, never a box in the page: a wrong code, an email or phone that already has an
 * account (409 ACCOUNT_EXISTS, with a "Log in" action), a limit with its wait, anything else. Fields the API
 * refused are marked red. The browser's own checks stay under their fields.
 */
type Details = { name: string; email: string; phone: string; password: string };
type Errors = Partial<Record<keyof Details, CheckKey | null>>;

/** Seconds left until `until` (a timestamp), counting down each second */
function useSecondsLeft(until: number) {
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    if (until <= Date.now()) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [until]);
  return Math.max(0, Math.ceil((until - now) / 1000));
}

export default function RegisterForm({ next }: { next: string | null }) {
  // Translation
  const t = useTranslations("Store.auth");
  const locale = useLocale() as Locale;

  // Sign-up
  const sendOtp = useSendRegisterOtp();
  const register = useRegister();
  const router = useRouter();
  const error = register.error ?? sendOtp.error;
  const { message, field, retry, kind, code: errorCode } = useErrorMessage(error);

  // Form state
  const [details, setDetails] = React.useState<Details>({ name: "", email: "", phone: "", password: "" });
  const [codeOpen, setCodeOpen] = React.useState(false);
  const [smsToo, setSmsToo] = React.useState(false);
  const [errors, setErrors] = React.useState<Errors>({});
  const [resendAt, setResendAt] = React.useState(0);
  const secondsLeft = useSecondsLeft(resendAt);
  const emailRef = React.useRef<HTMLInputElement>(null);
  // The details the last code was sent for: the same details again while that code is fresh just reopen the dialog
  const [sentFor, setSentFor] = React.useState<string | null>(null);

  const set = (key: keyof Details) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setDetails((d) => ({ ...d, [key]: e.target.value }));
    setErrors((x) => ({ ...x, [key]: null }));
  };
  const payload = () => ({
    name: details.name.trim(),
    email: details.email.trim(),
    phone: details.phone,
    password: details.password,
  });

  const codesSent = (sent: RegisterOtpSent) => {
    setSmsToo(sent.otpRequired);
    setResendAt(
      Date.now() +
        Math.max(sent.emailCode.resendInSeconds, sent.otpRequired ? sent.resendInSeconds : 0) * 1000,
    );
  };

  // Step 1: check, then ask the API to email the code (and text one when the store wants it)
  const submitDetails = (e: React.FormEvent) => {
    e.preventDefault();
    const found: Errors = {
      name: checkName(details.name),
      email: checkEmail(details.email),
      phone: checkPhone(details.phone),
      password: checkPassword(details.password),
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    register.reset();
    // Closed the dialog and pressed Continue again with nothing changed: the code already sent still works, and asking
    // for another before the resend time would only be refused (one code per email a minute)
    const key = JSON.stringify(payload());
    if (key === sentFor && secondsLeft > 0) {
      setCodeOpen(true);
      return;
    }
    sendOtp.mutate(
      { ...payload(), locale },
      {
        onSuccess: (sent) => {
          codesSent(sent);
          setSentFor(key);
          setCodeOpen(true);
        },
      },
    );
  };

  // Step 2: the code(s) from the dialog. A refused code (validation) stays in the dialog; anything else closes it.
  const verify = (emailCode: string, otp: string | undefined) =>
    register.mutate(
      { ...payload(), emailCode, ...(otp ? { otp } : {}) },
      {
        onSuccess: () => {
          setCodeOpen(false);
          toast.success(t("toast.created"), { description: t("toast.createdText") });
          router.replace(next ?? "/");
        },
        onError: (err) => {
          if (!isServiceError(err) || err.kind !== "validation") setCodeOpen(false);
        },
      },
    );

  const resend = () => {
    register.reset();
    sendOtp.mutate(
      { ...payload(), locale },
      {
        onSuccess: (sent) => {
          codesSent(sent);
          setSentFor(JSON.stringify(payload()));
          toast.success(t("toast.codeResent"));
        },
        onError: () => setCodeOpen(false),
      },
    );
  };

  // "Edit email": back to the form with the cursor in the email field (an email field can't take a caret position)
  const changeEmail = () => {
    setCodeOpen(false);
    register.reset();
    requestAnimationFrame(() => emailRef.current?.focus());
  };

  // The API's answer, as a toast. A refused code while the dialog is open is a wrong (or expired) code
  const wrongCode = codeOpen && Boolean(register.error) && kind === "validation";
  const exists = errorCode === "ACCOUNT_EXISTS";
  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
  const toastText = !error
    ? null
    : wrongCode
      ? t("code.wrong")
      : exists
        ? t("register.existsTitle")
        : kind === "rate_limited"
          ? (retry ?? message)
          : message;
  useErrorToast(
    error,
    toastText,
    exists
      ? {
          description: t("register.existsText"),
          action: { label: t("register.existsLogin"), onClick: () => router.push(loginHref) },
        }
      : undefined,
  );
  // The browser's checks are lines under their fields; a field the API refused is only marked red (its words are the toast)
  const fieldError = (key: keyof Details) => (errors[key] ? t(`errors.${errors[key]}`) : null);
  const invalid = (key: keyof Details) => Boolean(errors[key] || field(key)) || undefined;

  return (
    <form noValidate onSubmit={submitDetails} className="flex flex-col gap-5">
      <FieldGroup className="gap-4">
        <Field data-invalid={invalid("name")}>
          <FieldLabel htmlFor="register-name">{t("fields.name")}</FieldLabel>
          <Input
            id="register-name"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            placeholder={t("placeholders.name")}
            value={details.name}
            onChange={set("name")}
            aria-invalid={invalid("name")}
          />
          {fieldError("name") ? <FieldError>{fieldError("name")}</FieldError> : null}
        </Field>

        <Field data-invalid={invalid("email")}>
          <FieldLabel htmlFor="register-email">{t("fields.email")}</FieldLabel>
          <Input
            id="register-email"
            ref={emailRef}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            dir="ltr"
            placeholder={t("placeholders.email")}
            value={details.email}
            onChange={set("email")}
            aria-invalid={invalid("email")}
          />
          {fieldError("email") ? <FieldError>{fieldError("email")}</FieldError> : null}
        </Field>

        <Field data-invalid={invalid("phone")}>
          <FieldLabel htmlFor="register-phone">{t("fields.phone")}</FieldLabel>
          <PhoneInput
            id="register-phone"
            dialLabel={t("fields.dial")}
            autoComplete="tel-national"
            enterKeyHint="next"
            placeholder={t("placeholders.phone")}
            value={details.phone}
            onChange={set("phone")}
            aria-invalid={invalid("phone")}
          />
          {fieldError("phone") ? <FieldError>{fieldError("phone")}</FieldError> : null}
        </Field>

        <Field data-invalid={invalid("password")}>
          <FieldLabel htmlFor="register-password">{t("fields.password")}</FieldLabel>
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            enterKeyHint="done"
            placeholder={t("placeholders.newPassword")}
            value={details.password}
            onChange={set("password")}
            aria-invalid={invalid("password")}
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

      <CodeDialog
        open={codeOpen}
        onOpenChange={(o) => {
          setCodeOpen(o);
          if (!o) register.reset();
        }}
        email={details.email.trim()}
        phone={details.phone}
        smsToo={smsToo}
        secondsLeft={secondsLeft}
        verifying={register.isPending}
        wrong={wrongCode}
        resending={sendOtp.isPending && codeOpen}
        onSubmit={verify}
        onResend={resend}
        onChangeEmail={changeEmail}
        onTyping={() => register.reset()}
      />
    </form>
  );
}
