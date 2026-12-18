"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "@/components/ui/toast";
import { FiMail } from "react-icons/fi";
import { ImSpinner2 } from "react-icons/im";
import PasswordInput from "@/components/shared/form/password-input";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAdminLogin } from "@/hooks/use-auth";
import { type LoginFields, useLoginSchema } from "@/lib/schemas/auth.schema";

export default function LoginForm() {
  // Translation
  const t = useTranslations("Auth");

  // Login hook
  const { adminLogin, isPending } = useAdminLogin();

  // Sent back here after the session ended
  const expired = useSearchParams().get("expired") === "1";
  useEffect(() => {
    if (expired) toast.error(t("session_expired"), { id: "session-expired" });
  }, [expired, t]);

  // Schema and form
  const schema = useLoginSchema();
  const form = useForm<LoginFields>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Submit
  const onSubmit = (data: LoginFields) => {
    adminLogin(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="w-full space-y-5">
        {/* Email */}
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("email")}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="email"
                  dir="ltr"
                  autoComplete="username"
                  placeholder={t("email_placeholder")}
                  startIcon={<FiMail className="size-5" />}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Password */}
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("password")}</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete="current-password"
                  placeholder={t("password_placeholder")}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Submit */}
        <Button disabled={isPending} type="submit" className="mt-2 w-full">
          {isPending ? <ImSpinner2 className="size-5 animate-spin" /> : t("submit")}
        </Button>
      </form>
    </Form>
  );
}
