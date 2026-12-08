"use client";

import type { VariantProps } from "class-variance-authority";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ComponentProps, useState } from "react";
import { TbLockPassword } from "react-icons/tb";
import { Input, type inputVariants } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";

type PasswordInputProps = Omit<ComponentProps<"input">, "type"> & VariantProps<typeof inputVariants>;

/** Password field with a show/hide toggle. Spreads everything else onto the input (works with react-hook-form). */
export default function PasswordInput({ className, inputSize, radius, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const t = useTranslations("Common");

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? "text" : "password"}
        inputSize={inputSize}
        radius={radius}
        startIcon={<TbLockPassword className="size-5" />}
        className={cn("pe-12", className)}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={t(visible ? "hide_password" : "show_password")}
        className="flex-center absolute end-4 top-1/2 -translate-y-1/2 cursor-pointer text-weakest transition-colors hover:text-weak"
      >
        {visible ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
      </button>
    </div>
  );
}
