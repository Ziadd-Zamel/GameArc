"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";

import { MailIcon, UserRoundIcon } from "lucide-react";

import { IconInput } from "@/components/features/auth/icon-input";
import { PasswordInput } from "@/components/features/auth/password-input";
import { PhoneInput } from "@/components/features/auth/phone-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { toast } from "@/components/ui/sonner";
import { useErrorMessage, useErrorToast, useRegister, useSendRegisterOtp } from "@/hooks";
import { resumeHref } from "@/lib/purchase/draft";
import { Link, useRouter } from "@/i18n/navigation";
import { isServiceError } from "@/lib/errors/service-error";

import { checkEmail, checkName, checkPassword, checkPhone, focusFirstInvalid, type CheckKey } from "./checks";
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

export default function RegisterForm({
  next,
  checkout,
}: {
  next: string | null;
  /** On the checkout its one button (outside the form) submits this form, so the form draws none of its own.
   *  There the fields have an icon and a placeholder; their labels are for screen readers only. */
  checkout?: {
    formId: string;
    onPending: (pending: boolean) => void;
    /** Signed in: the checkout goes on to pay by itself */
    onSignedIn: () => void;
  };
}) {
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

  // Two presses in the same instant send once: the second would be refused and hide the code dialog
  const sending = React.useRef(false);

  // Step 1: check, then ask the API to email the code (and text one when the store wants it)
  const submitDetails = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending.current) return;
    const found: Errors = {
      name: checkName(details.name),
      email: checkEmail(details.email),
      phone: checkPhone(details.phone),
      password: checkPassword(details.password),
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      focusFirstInvalid(e.currentTarget);
      return;
    }
    register.reset();
    // Closed the dialog and pressed Continue again with nothing changed: the code already sent still works, and asking
    // for another before the resend time would only be refused (one code per email a minute)
    const key = JSON.stringify(payload());
    if (key === sentFor && secondsLeft > 0) {
      setCodeOpen(true);
      return;
    }
    sending.current = true;
    sendOtp.mutate(
      { ...payload(), locale },
      {
        onSuccess: (sent) => {
          codesSent(sent);
          setSentFor(key);
          setCodeOpen(true);
        },
        onSettled: () => {
          sending.current = false;
        },
      },
    );
  };

  // Step 2: the code(s) from the dialog. A refused code (validation) stays in the dialog; anything else closes it.
  const verify = (emailCode: string, otp: string | undefined) =>
    // The promise, not mutate's callbacks: on the checkout this form leaves the page as soon as the session is stored
    void register.mutateAsync({ ...payload(), emailCode, ...(otp ? { otp } : {}) }).then(
      () => {
        setCodeOpen(false);
        toast.success(t(checkout ? "toast.confirmed" : "toast.created"));
        if (checkout) checkout.onSignedIn();
        else router.replace(next ?? resumeHref() ?? "/");
      },
      (err: unknown) => {
        if (!isServiceError(err) || err.kind !== "validation") setCodeOpen(false);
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

  const onPending = checkout?.onPending;
  const pending = sendOtp.isPending;
  React.useEffect(() => {
    onPending?.(pending);
    // Switching to the other form: the button is free again
    return () => onPending?.(false);
  }, [onPending, pending]);

  // The API's answer, as a toast. A refused code while the dialog is open is a wrong (or expired) code
  const wrongCode = codeOpen && Boolean(register.error) && kind === "validation";
  const exists = errorCode === "ACCOUNT_EXISTS";
  const toastText = !error
    ? null
    : wrongCode
      ? t("code.wrong")
      : exists
        ? t("register.existsTitle")
        : kind === "rate_limited"
          ? (retry ?? message)
          : message;
  useErrorToast(error, toastText);
  // The browser's checks are lines under their fields; a field the API refused is only marked red (its words are the toast)
  const fieldError = (key: keyof Details) => (errors[key] ? t(`errors.${errors[key]}`) : null);
  const invalid = (key: keyof Details) => Boolean(errors[key] || field(key)) || undefined;

  const labelClass = checkout ? "sr-only" : undefined;
  const nameProps = {
    id: "register-name",
    autoComplete: "name",
    autoCapitalize: "words",
    enterKeyHint: "next",
    value: details.name,
    onChange: set("name"),
    "aria-invalid": invalid("name"),
  } as const;
  const emailProps = {
    id: "register-email",
    ref: emailRef,
    type: "email",
    inputMode: "email",
    autoComplete: "email",
    autoCapitalize: "none",
    spellCheck: false,
    enterKeyHint: "next",
    dir: "ltr",
    value: details.email,
    onChange: set("email"),
    "aria-invalid": invalid("email"),
  } as const;

  return (
    <form id={checkout?.formId} noValidate onSubmit={submitDetails} className="flex flex-col gap-5">
      <FieldGroup className="gap-4">
        <Field data-invalid={invalid("name")}>
          <FieldLabel htmlFor="register-name" className={labelClass}>
            {t("fields.name")}
          </FieldLabel>
          {checkout ? (
            <IconInput icon={UserRoundIcon} placeholder={t("fields.name")} {...nameProps} />
          ) : (
            <Input placeholder={t("placeholders.name")} {...nameProps} />
          )}
          {fieldError("name") ? <FieldError>{fieldError("name")}</FieldError> : null}
        </Field>

        <Field data-invalid={invalid("email")}>
          <FieldLabel htmlFor="register-email" className={labelClass}>
            {t("fields.email")}
          </FieldLabel>
          {checkout ? (
            <IconInput icon={MailIcon} placeholder={t("fields.email")} {...emailProps} />
          ) : (
            <Input placeholder={t("placeholders.email")} {...emailProps} />
          )}
          {fieldError("email") ? <FieldError>{fieldError("email")}</FieldError> : null}
        </Field>

        <Field data-invalid={invalid("phone")}>
          <FieldLabel htmlFor="register-phone" className={labelClass}>
            {t("fields.phone")}
          </FieldLabel>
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
          <FieldLabel htmlFor="register-password" className={labelClass}>
            {t("fields.password")}
          </FieldLabel>
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            enterKeyHint="done"
            placeholder={t(checkout ? "placeholders.newPasswordShort" : "placeholders.newPassword")}
            value={details.password}
            onChange={set("password")}
            aria-invalid={invalid("password")}
            labels={{ show: t("fields.show"), hide: t("fields.hide") }}
          />
          {fieldError("password") ? <FieldError>{fieldError("password")}</FieldError> : null}
        </Field>
      </FieldGroup>

      {checkout ? null : (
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
      )}

      {checkout ? null : (
        <Button type="submit" size="lg" className="w-full" loading={sendOtp.isPending}>
          {t("register.submit")}
        </Button>
      )}

      <CodeDialog
        open={codeOpen}
        onOpenChange={(o) => {
          setCodeOpen(o);
          if (!o) register.reset();
        }}
        email={details.email.trim()}
        phone={details.phone}
        smsToo={smsToo}
        confirmLabel={checkout ? t("code.confirmCheckout") : undefined}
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
