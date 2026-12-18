"use client";

import * as React from "react";
import { BadgeCheckIcon, KeyRoundIcon, UserRoundIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { PasswordInput } from "@/components/features/auth/password-input";
import { PhoneInput } from "@/components/features/auth/phone-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardHeading, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { IconBox } from "@/components/ui/icon-box";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/sonner";
import { useChangePassword, useErrorMessage, useErrorToast, useUpdateMe } from "@/hooks";
import { useRouter } from "@/i18n/navigation";

import {
  checkName,
  checkPassword,
  checkPasswordFilled,
  checkPhone,
  type CheckKey,
} from "../../(auth)/_components/checks";

/*
 * The account's settings, each a kit Card with an icon header. The API's answers are toasts; a field it refused is marked red.
 *  - ProfileSection: name and Egyptian mobile (PATCH /users/me); the email is shown (verified or not), not editable.
 *  - SecuritySection: change password (every session ends, then log in again). Sign out is in the page (account-view).
 */

/** The API keeps +20…; the field shows the local 01… form */
const localPhone = (p: string | null) => (p ? p.replace(/^\+?20(?=1\d{9}$)/, "0") : "");

/* ------------------------------------------------ My details ------------------------------------------------ */

export function ProfileSection({ user }: { user: Customer }) {
  const t = useTranslations("Store.account.profile");
  const ta = useTranslations("Store.auth");
  const update = useUpdateMe();
  const { message, field } = useErrorMessage(update.error);
  // The API's answers are toasts; a field it refused is marked red
  useErrorToast(update.error, message);
  const [name, setName] = React.useState(user.name ?? "");
  const [phone, setPhone] = React.useState(localPhone(user.phone));
  const [errors, setErrors] = React.useState<{ name?: CheckKey | null; phone?: CheckKey | null }>({});

  const changed = name.trim() !== (user.name ?? "") || phone !== localPhone(user.phone);
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const found = { name: checkName(name), phone: phone ? checkPhone(phone) : null };
    setErrors(found);
    if (found.name || found.phone || !changed) return;
    update.mutate(
      {
        ...(name.trim() !== (user.name ?? "") ? { name: name.trim() } : {}),
        ...(phone !== localPhone(user.phone) ? { phone } : {}),
      },
      { onSuccess: () => toast.success(t("saved")) },
    );
  };
  const nameError = errors.name ? ta(`errors.${errors.name}`) : null;
  const phoneError = errors.phone ? ta(`errors.${errors.phone}`) : null;

  return (
    <Card className="gap-5 p-[clamp(16px,2.4vw,22px)]">
      <CardHeader>
        <IconBox tone="royal">
          <UserRoundIcon />
        </IconBox>
        <CardHeading>
          <CardTitle className="font-heading text-[18px]">{t("title")}</CardTitle>
          <CardDescription>{t("subtitle")}</CardDescription>
        </CardHeading>
      </CardHeader>
      <form noValidate onSubmit={save} className="flex flex-col gap-5">
        <FieldGroup className="gap-4 rounded-[18px] bg-field-panel p-4 sm:p-5">
          <Field data-invalid={Boolean(nameError || field("name")) || undefined}>
            <FieldLabel htmlFor="acc-name">{t("name")}</FieldLabel>
            <Input
              id="acc-name"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrors((x) => ({ ...x, name: null }));
                update.reset();
              }}
              aria-invalid={Boolean(nameError || field("name")) || undefined}
            />
            {nameError ? <FieldError>{nameError}</FieldError> : null}
          </Field>
          <Field>
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor="acc-email">{t("email")}</FieldLabel>
              {user.emailVerifiedAt ? (
                <Badge tone="success" size="sm" icon={<BadgeCheckIcon />}>
                  {t("verified")}
                </Badge>
              ) : null}
            </div>
            <Input id="acc-email" dir="ltr" value={user.email} readOnly disabled />
            <FieldDescription>{t("emailFixed")}</FieldDescription>
          </Field>
          <Field data-invalid={Boolean(phoneError || field("phone")) || undefined}>
            <FieldLabel htmlFor="acc-phone">{t("phone")}</FieldLabel>
            <PhoneInput
              id="acc-phone"
              dialLabel={ta("fields.dial")}
              placeholder="01012345678"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setErrors((x) => ({ ...x, phone: null }));
                update.reset();
              }}
              aria-invalid={Boolean(phoneError || field("phone")) || undefined}
            />
            {phoneError ? (
              <FieldError>{phoneError}</FieldError>
            ) : phone !== localPhone(user.phone) ? (
              <FieldDescription>{t("phoneNote")}</FieldDescription>
            ) : null}
          </Field>
        </FieldGroup>
        <Button
          type="submit"
          size="lg"
          className="w-full sm:w-auto sm:self-end"
          disabled={!changed}
          loading={update.isPending}
        >
          {t("save")}
        </Button>
      </form>
    </Card>
  );
}

/* ------------------------------------------------ Security ------------------------------------------------ */

export function SecuritySection() {
  const t = useTranslations("Store.account.security");
  const ta = useTranslations("Store.auth");
  const router = useRouter();
  const change = useChangePassword();
  const { message, kind, field } = useErrorMessage(change.error);
  const [current, setCurrent] = React.useState("");
  const [next, setNext] = React.useState("");
  const [errors, setErrors] = React.useState<{ current?: CheckKey | null; next?: CheckKey | null }>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = { current: checkPasswordFilled(current), next: checkPassword(next) };
    setErrors(found);
    if (found.current || found.next) return;
    change.mutate(
      { currentPassword: current, newPassword: next },
      { onSuccess: () => router.replace(`/login?next=${encodeURIComponent("/account")}`) },
    );
  };
  // A 400 about the new password names that field; a plain 400 or 401 means the current password is wrong
  const newPasswordError = change.isError ? field("newPassword") : undefined;
  const wrong = change.isError && !newPasswordError && (kind === "unauthorized" || kind === "validation");
  const labels = { show: ta("fields.show"), hide: ta("fields.hide") };
  // The API's answers are toasts; the new password is marked red when the API refused it
  useErrorToast(change.error, wrong ? t("wrong") : message);

  return (
    <div className="flex flex-col gap-4">
      <Card className="gap-5 p-[clamp(16px,2.4vw,22px)]">
        <CardHeader>
          <IconBox tone="royal">
            <KeyRoundIcon />
          </IconBox>
          <CardHeading>
            <CardTitle className="font-heading text-[18px]">{t("title")}</CardTitle>
            <CardDescription>{t("subtitle")}</CardDescription>
          </CardHeading>
        </CardHeader>
        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
          <FieldGroup className="gap-4 rounded-[18px] bg-field-panel p-4 sm:p-5">
            <Field data-invalid={Boolean(errors.current) || undefined}>
              <FieldLabel htmlFor="acc-current">{t("current")}</FieldLabel>
              <PasswordInput
                id="acc-current"
                autoComplete="current-password"
                value={current}
                onChange={(e) => {
                  setCurrent(e.target.value);
                  setErrors((x) => ({ ...x, current: null }));
                  change.reset();
                }}
                aria-invalid={Boolean(errors.current) || undefined}
                labels={labels}
              />
              {errors.current ? <FieldError>{ta(`errors.${errors.current}`)}</FieldError> : null}
            </Field>
            <Field data-invalid={Boolean(errors.next || newPasswordError) || undefined}>
              <FieldLabel htmlFor="acc-next">{t("next")}</FieldLabel>
              <PasswordInput
                id="acc-next"
                autoComplete="new-password"
                value={next}
                onChange={(e) => {
                  setNext(e.target.value);
                  setErrors((x) => ({ ...x, next: null }));
                  change.reset();
                }}
                aria-invalid={Boolean(errors.next || newPasswordError) || undefined}
                labels={labels}
              />
              {errors.next ? (
                <FieldError>{ta(`errors.${errors.next}`)}</FieldError>
              ) : (
                <FieldDescription>{t("note")}</FieldDescription>
              )}
            </Field>
          </FieldGroup>
          <Button type="submit" size="lg" className="w-full sm:w-auto sm:self-end" loading={change.isPending}>
            {t("submit")}
          </Button>
        </form>
      </Card>
    </div>
  );
}
