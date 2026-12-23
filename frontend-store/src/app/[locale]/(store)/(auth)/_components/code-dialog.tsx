"use client";

import * as React from "react";
import { MailCheckIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogHeading,
  DialogIcon,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { latinDigits } from "@/lib/utils/latin-digits";

/*
 * Email verification, in a dialog over the sign-up form (the form and everything typed stay behind it).
 *  - The code field has focus when it opens; a pasted code or the phone's one-time-code suggestion fills all six, and
 *    six digits send it at once. When the store also texts a code (otpRequired), both are asked before sending.
 *  - "Confirm" keeps its size while it spins. A wrong code marks the boxes red, clears them and puts the cursor back;
 *    the message itself is a toast (the form shows it), never a line in the dialog.
 *  - Resend after its countdown; "Change email" closes the dialog and puts the cursor in the email field.
 */
export default function CodeDialog({
  open,
  onOpenChange,
  email,
  phone,
  smsToo,
  confirmLabel,
  secondsLeft,
  verifying,
  wrong,
  resending,
  onSubmit,
  onResend,
  onChangeEmail,
  onTyping,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
  phone: string;
  smsToo: boolean;
  /** The button's words when they are not "Confirm and create account" (the checkout) */
  confirmLabel?: string;
  /** Seconds until a new code may be sent */
  secondsLeft: number;
  verifying: boolean;
  /** The API refused the code(s): wrong, expired or used */
  wrong: boolean;
  resending: boolean;
  onSubmit: (emailCode: string, otp: string | undefined) => void;
  onResend: () => void;
  onChangeEmail: () => void;
  /** The customer types again after a refused code (clears the refusal) */
  onTyping: () => void;
}) {
  const t = useTranslations("Store.auth");
  const [emailCode, setEmailCode] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const emailRef = React.useRef<HTMLInputElement>(null);
  const smsRef = React.useRef<HTMLInputElement>(null);

  // A refused code: empty the boxes and put the cursor back once the field is enabled again
  const [seenWrong, setSeenWrong] = React.useState(false);
  if (wrong !== seenWrong) {
    setSeenWrong(wrong);
    if (wrong) {
      setEmailCode("");
      setOtp("");
    }
  }
  React.useEffect(() => {
    if (wrong && !verifying) requestAnimationFrame(() => emailRef.current?.focus());
  }, [wrong, verifying]);

  const ready = emailCode.length === 6 && (!smsToo || otp.length === 6);
  const send = (e = emailCode, s = otp) => {
    if (verifying || e.length !== 6 || (smsToo && s.length !== 6)) return;
    onSubmit(e, smsToo ? s : undefined);
  };

  const field = { wrong, disabled: verifying, onTyping: () => wrong && onTyping() };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="sm"
        layout="centered"
        closeLabel={t("code.close")}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          emailRef.current?.focus();
        }}
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogIcon>
            <MailCheckIcon aria-hidden />
          </DialogIcon>
          <DialogHeading>
            <DialogTitle>{t("code.title")}</DialogTitle>
            <DialogDescription>
              {t("code.sentTo")}
              {/* Always on its own line, and never broken mid-address unless it can't fit at all */}
              <bdi dir="ltr" className="mt-0.5 block font-bold [overflow-wrap:anywhere] text-fg-strong">
                {email}
              </bdi>
            </DialogDescription>
          </DialogHeading>
        </DialogHeader>

        <DialogBody className="flex flex-col items-center gap-4">
          <Button type="button" variant="link" size="sm" onClick={onChangeEmail} className="-mt-2">
            {t("code.changeEmail")}
          </Button>

          {/* The kit's code boxes sit on the tinted field panel, like every kit field */}
          <div className="flex w-full flex-col items-center gap-4 rounded-[18px] bg-field-panel p-4">
            {smsToo ? (
              <>
                <Field className="items-center">
                  <FieldLabel htmlFor="code-email" className="mx-auto">
                    {t("fields.emailCode")}
                  </FieldLabel>
                  <CodeField
                    {...field}
                    id="code-email"
                    ref={emailRef}
                    value={emailCode}
                    onChange={setEmailCode}
                    onComplete={(v) => (otp.length === 6 ? send(v, otp) : smsRef.current?.focus())}
                  />
                </Field>
                <Field className="items-center">
                  <FieldLabel htmlFor="code-sms" className="mx-auto">
                    {t("fields.smsCode")}{" "}
                    <bdi dir="ltr" className="font-bold">
                      {phone}
                    </bdi>
                  </FieldLabel>
                  <CodeField
                    {...field}
                    id="code-sms"
                    ref={smsRef}
                    value={otp}
                    onChange={setOtp}
                    onComplete={(v) => send(emailCode, v)}
                  />
                </Field>
              </>
            ) : (
              <CodeField
                {...field}
                id="code-email"
                ref={emailRef}
                value={emailCode}
                onChange={setEmailCode}
                onComplete={(v) => send(v, "")}
              />
            )}
          </div>
          <p className="text-center text-[13px] leading-5 text-fg-muted">{t("register.checkSpam")}</p>
        </DialogBody>

        <DialogFooter className="flex-col-reverse items-stretch gap-1">
          <div className="grid h-10 place-items-center">
            {secondsLeft > 0 ? (
              <span className="text-[14px] text-fg-muted tabular-nums">
                {t("code.resendIn", { s: secondsLeft })}
              </span>
            ) : (
              <Button type="button" variant="link" loading={resending} onClick={onResend}>
                {t("register.resend")}
              </Button>
            )}
          </div>
          <Button
            type="button"
            size="lg"
            className="w-full"
            loading={verifying}
            disabled={!ready}
            onClick={() => send()}
          >
            {confirmLabel ?? t("code.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Six code boxes (the kit's InputOTP): numbers only, the phone's one-time-code suggestion, paste fills all six */
function CodeField({
  id,
  ref,
  value,
  onChange,
  onComplete,
  onTyping,
  wrong,
  disabled,
}: {
  id: string;
  ref: React.Ref<HTMLInputElement>;
  value: string;
  onChange: (v: string) => void;
  onComplete: (v: string) => void;
  onTyping: () => void;
  wrong: boolean;
  disabled: boolean;
}) {
  return (
    <InputOTP
      ref={ref}
      id={id}
      maxLength={6}
      value={value}
      onChange={(v: string) => {
        onChange(latinDigits(v));
        onTyping();
      }}
      onComplete={onComplete}
      inputMode="numeric"
      pattern="^[0-9٠-٩۰-۹]*$"
      autoComplete="one-time-code"
      disabled={disabled}
      aria-invalid={wrong || undefined}
      containerClassName="justify-center"
    >
      <InputOTPGroup>
        {Array.from({ length: 6 }, (_, i) => (
          <InputOTPSlot key={i} index={i} aria-invalid={wrong || undefined} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
}
