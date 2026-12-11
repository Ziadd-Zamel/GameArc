"use client";

import { toast } from "@/components/ui/toast";
import { useTranslations } from "next-intl";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface CopyButtonProps {
  value: string;
  ariaLabel?: string;
  title?: string;
  className?: string;
}

function useCopyToClipboard(value: string) {
  const tr = useTranslations("Toasts");

  return async () => {
    try {
      if (!navigator?.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(value);
      toast.success(tr("copied"));
    } catch (error) {
      console.error("Failed to copy value:", error);
      toast.error(tr("copy_failed"));
    }
  };
}

export default function CopyButton({
  value,
  ariaLabel = "Copy",
  title = "Copy",
  className,
}: CopyButtonProps) {
  const handleCopy = useCopyToClipboard(value);

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-md"
      aria-label={ariaLabel}
      title={title}
      onClick={handleCopy}
      className={cn("shrink-0 rounded-lg", className)}
    >
      <Copy className="size-4" />
    </Button>
  );
}

type CopyCodeButtonProps = {
  value: string;
  title?: string;
  className?: string;
};

export function CopyCodeButton({
  value,
  title,
  className,
}: CopyCodeButtonProps) {
  const handleCopy = useCopyToClipboard(value);

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      title={title}
      aria-label={title}
      onClick={handleCopy}
      className={cn("rounded-md", className)}
    >
      {value}
      <Copy className="size-4 shrink-0" />
    </Button>
  );
}
