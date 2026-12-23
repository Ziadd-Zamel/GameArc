"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { PasswordInput } from "@/components/features/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { useErrorMessage, useErrorToast, useLogin } from "@/hooks";
import { resumeHref } from "@/lib/purchase/draft";
import { Link, useRouter } from "@/i18n/navigation";

import { checkEmail, checkPasswordFilled, focusFirstInvalid, type CheckKey } from "./checks";

/*
 * Login with email and password (POST /auth/login, through useLogin: the session is stored as cookies on the server).
 *  - Checked in the browser first (email shape, password filled); each field shows its own message.
 *  - The API's answer is a toast, never a box in the form: a wrong email or password (401), a blocked account (403),
 *    a limit with its wait, or the store's error message. A field the API refused is marked red.
 *  - "Forgot your password?" sits beside the password label. Signed in: back to ?next= or home.
 */
export default function LoginForm({
  next,
  checkout,
}: {
  next: string | null;
  /** On the checkout its one button (outside the form) submits this form, so the form draws none of its own */
  checkout?: {
    formId: string;
    onPending: (pending: boolean) => void;
    /** Signed in: the checkout goes on to pay by itself */
    onSignedIn: () => void;
  };
}) {
  // Translation
  const t = useTranslations("Store.auth");

  // Login
  const login = useLogin();
  const router = useRouter();
  const { message, field, retry, kind } = useErrorMessage(login.error);

  // Form state
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<{ email?: CheckKey | null; password?: CheckKey | null }>({});

  // Two presses in the same instant send once
  const sending = React.useRef(false);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending.current) return;
    const found = { email: checkEmail(email), password: checkPasswordFilled(password) };
    setErrors(found);
    if (found.email || found.password) {
      focusFirstInvalid(e.currentTarget);
      return;
    }
    // The promise, not mutate's callbacks: on the checkout this form leaves the page as soon as the session is stored
    sending.current = true;
    login.mutateAsync({ email: email.trim(), password }).then(
      () => (checkout ? checkout.onSignedIn() : router.replace(next ?? resumeHref() ?? "/")),
      () => {
        sending.current = false; // Shown as a toast below
      },
    );
  };

  const onPending = checkout?.onPending;
  const pending = login.isPending;
  React.useEffect(() => {
    onPending?.(pending);
    // Switching to the other form: the button is free again
    return () => onPending?.(false);
  }, [onPending, pending]);

  // The API's answer, as a toast
  const toastText = !login.error
    ? null
    : kind === "unauthorized"
      ? t("errors.wrongLogin")
      : kind === "forbidden"
        ? t("errors.blocked")
        : kind === "rate_limited"
          ? (retry ?? message)
          : message;

  useErrorToast(login.error, toastText);

  const emailProps = {
    id: "login-email",
    type: "email",
    inputMode: "email",
    autoComplete: "username email",
    autoCapitalize: "none",
    spellCheck: false,
    enterKeyHint: "next",
    dir: "ltr",
    value: email,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setEmail(e.target.value);
      setErrors((x) => ({ ...x, email: null }));
    },
    "aria-invalid": Boolean(errors.email || field("email")) || undefined,
    "aria-describedby": errors.email ? "login-email-error" : undefined,
  } as const;

  return (
    <form id={checkout?.formId} noValidate onSubmit={submit} className="flex flex-col gap-5">
      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(errors.email || field("email")) || undefined}>
          <FieldLabel htmlFor="login-email">{t("fields.email")}</FieldLabel>
          <Input placeholder={t("placeholders.email")} {...emailProps} />
          {errors.email ? (
            <FieldError id="login-email-error">{t(`errors.${errors.email}`)}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors.password) || undefined}>
          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor="login-password">{t("fields.password")}</FieldLabel>
            <Button asChild variant="link" size="sm" className="-my-1.5">
              <Link href="/forgot-password">{t("login.forgot")}</Link>
            </Button>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            enterKeyHint="go"
            placeholder={t("placeholders.loginPassword")}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((x) => ({ ...x, password: null }));
            }}
            aria-invalid={Boolean(errors.password) || undefined}
            labels={{ show: t("fields.show"), hide: t("fields.hide") }}
          />
          {errors.password ? <FieldError>{t(`errors.${errors.password}`)}</FieldError> : null}
        </Field>
      </FieldGroup>

      {checkout ? null : (
        <Button type="submit" size="lg" className="w-full" loading={login.isPending}>
          {t("login.submit")}
        </Button>
      )}
    </form>
  );
}
