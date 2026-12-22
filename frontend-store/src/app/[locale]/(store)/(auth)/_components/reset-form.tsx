"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { PasswordInput } from "@/components/features/auth/password-input";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { toast } from "@/components/ui/sonner";
import { useErrorMessage, useErrorToast, useResetPassword } from "@/hooks";
import { Link, useRouter } from "@/i18n/navigation";

import { checkConfirm, checkPassword, type CheckKey } from "./checks";

/*
 * Reset password, from the emailed link (?token=; POST /auth/reset-password, through useResetPassword): the new password
 * twice (8+, letters and numbers, the same). Every session of the account ends (the API's rule), so success is a
 * toast and the customer goes to log in. Every answer of the API is a toast, never a box in the page: a used or
 * expired link offers a new one in an alert above the form. A link with no token at all (nothing was asked yet) explains itself.
 */
export default function ResetForm({ token }: { token: string | null }) {
  // Translation
  const t = useTranslations("Store.auth");

  // Request
  const reset = useResetPassword();
  const router = useRouter();
  const { message, retry, kind } = useErrorMessage(reset.error);
  // A used or expired link answers 400 (validation); anything else is the store's message
  const badLink = kind === "validation";
  // A bad link needs a new one, so it stays on the page as an alert with the way to get it
  useErrorToast(reset.error, badLink ? null : kind === "rate_limited" ? (retry ?? message) : message);

  // Form state
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [errors, setErrors] = React.useState<{ password?: CheckKey | null; confirm?: CheckKey | null }>({});

  // The token is in this component now: take it out of the address bar and history
  React.useEffect(() => {
    if (token) window.history.replaceState(window.history.state, "", window.location.pathname);
  }, [token]);

  const newLink = (
    <Button asChild size="sm">
      <Link href="/forgot-password">{t("reset.newLink")}</Link>
    </Button>
  );

  // No token in the link
  if (!token) {
    return (
      <Alert tone="warning" title={t("reset.badLinkTitle")} actions={newLink}>
        {t("reset.badLinkText")}
      </Alert>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = { password: checkPassword(password), confirm: checkConfirm(confirm, password) };
    setErrors(found);
    if (found.password || found.confirm) return;
    reset.mutate(
      { token, password },
      {
        onSuccess: () => {
          toast.success(t("reset.doneTitle"));
          router.replace("/login");
        },
      },
    );
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      {badLink ? (
        <Alert tone="warning" title={t("reset.badLinkTitle")} actions={newLink}>
          {t("reset.expiredText")}
        </Alert>
      ) : null}
      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(errors.password) || undefined}>
          <FieldLabel htmlFor="reset-password">{t("fields.newPassword")}</FieldLabel>
          <PasswordInput
            id="reset-password"
            autoComplete="new-password"
            enterKeyHint="next"
            placeholder={t("placeholders.newPassword")}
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
        <Field data-invalid={Boolean(errors.confirm) || undefined}>
          <FieldLabel htmlFor="reset-confirm">{t("fields.confirmPassword")}</FieldLabel>
          <PasswordInput
            id="reset-confirm"
            autoComplete="new-password"
            enterKeyHint="done"
            placeholder={t("placeholders.confirm")}
            value={confirm}
            onChange={(e) => {
              setConfirm(e.target.value);
              setErrors((x) => ({ ...x, confirm: null }));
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
  );
}
