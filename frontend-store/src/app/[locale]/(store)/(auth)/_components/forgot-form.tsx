"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/sonner";
import { useErrorMessage, useErrorToast, useForgotPassword } from "@/hooks";

import { checkEmail, type CheckKey } from "./checks";

/*
 * Forgot password (POST /auth/forgot-password, through useForgotPassword): the email, then a toast. The API answers the
 * same whether the account exists or not (so accounts can't be discovered), so the toast says "if an account uses this
 * email". Every answer of the API is a toast, never a screen or box in the page: the form stays, and the button counts
 * down to sending the same address again.
 */
const RESEND_SECONDS = 60;

export default function ForgotForm() {
  // Translation
  const t = useTranslations("Store.auth");
  const locale = useLocale() as Locale;

  // Request
  const forgot = useForgotPassword();
  const { message, retry, kind } = useErrorMessage(forgot.error);
  useErrorToast(forgot.error, kind === "rate_limited" ? (retry ?? message) : message);

  // Form state
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<CheckKey | null>(null);
  const [sentTo, setSentTo] = React.useState<string | null>(null);
  const [wait, setWait] = React.useState(0);

  React.useEffect(() => {
    if (wait <= 0) return;
    const id = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(id);
  }, [wait]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = checkEmail(email);
    setError(found);
    if (found || wait > 0) return;
    const address = email.trim();
    forgot.mutate(
      { email: address, locale },
      {
        onSuccess: () => {
          setSentTo(address);
          setWait(RESEND_SECONDS);
          toast.success(t("forgot.sentTitle"), { description: t("forgot.sentHint") });
        },
      },
    );
  };

  // The same address again waits for the countdown; another address can be sent at once
  const waiting = wait > 0 && email.trim() === sentTo;

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <Field data-invalid={Boolean(error) || undefined}>
        <FieldLabel htmlFor="forgot-email">{t("fields.email")}</FieldLabel>
        <Input
          id="forgot-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="send"
          dir="ltr"
          placeholder={t("placeholders.email")}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(null);
            if (e.target.value.trim() !== sentTo) setWait(0);
          }}
          aria-invalid={Boolean(error) || undefined}
        />
        {error ? <FieldError>{t(`errors.${error}`)}</FieldError> : null}
      </Field>

      <Button
        type="submit"
        size="lg"
        className="w-full tabular-nums"
        loading={forgot.isPending}
        disabled={waiting}
      >
        {waiting
          ? t("register.resendIn", { s: wait })
          : sentTo && email.trim() === sentTo
            ? t("forgot.resend")
            : t("forgot.submit")}
      </Button>
    </form>
  );
}
