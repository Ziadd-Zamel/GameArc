"use client";

import { ImagePlus, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

type ImageUploaderProps = {
  value: UploadedImage | null;
  onChange: (image: UploadedImage | null) => void;
  /** Sends the file to the API and returns its stored path and URL; throws on failure */
  upload: (file: File) => Promise<UploadedImage>;
  /** Shown as the image's alt text in the preview */
  alt?: string;
  disabled?: boolean;
  /** A required image has no remove button, only replace */
  required?: boolean;
  invalid?: boolean;
  /** The preview box shape, a Tailwind aspect class; 4:3 by default */
  aspect?: string;
  className?: string;
};

/** Pick an image, upload it right away and keep its path in the form. JPEG, PNG or WebP up to 2 MB. */
export function ImageUploader({
  value,
  onChange,
  upload,
  alt = "",
  disabled,
  required,
  invalid,
  aspect = "aspect-[4/3]",
  className,
}: ImageUploaderProps) {
  const t = useTranslations("Common.image_uploader");
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!TYPES.includes(file.type)) return void toast.error(t("wrong_type"));
    if (file.size > MAX_BYTES) return void toast.error(t("too_big"));

    setIsUploading(true);
    try {
      onChange(await upload(file));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("failed"));
    } finally {
      setIsUploading(false);
      // The same file can be picked again after a failure
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const pick = () => inputRef.current?.click();
  const locked = disabled || isUploading;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <input
        ref={inputRef}
        type="file"
        accept={TYPES.join(",")}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
        disabled={locked}
      />

      {value ? (
        <div
          className={cn(
            "group relative w-full overflow-hidden rounded-sm border border-border-default bg-surface-neutral",
            aspect,
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- our API's upload, any size */}
          <img src={value.url} alt={alt} className="size-full object-contain" />
          {isUploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-surface-raised/70">
              <Loader2 className="size-6 animate-spin text-brand-primary" />
            </div>
          )}
          {!disabled && !isUploading && (
            <div className="absolute end-2 top-2 flex gap-2">
              <Button
                type="button"
                size="icon-md"
                variant="outline"
                className="rounded-lg border bg-surface-raised"
                aria-label={t("replace")}
                onClick={pick}
              >
                <RefreshCw className="size-4" />
              </Button>
              {!required && (
                <Button
                  type="button"
                  size="icon-md"
                  variant="outline"
                  className="rounded-lg border bg-surface-raised text-error"
                  aria-label={t("remove")}
                  onClick={() => onChange(null)}
                >
                  <Trash2 className="size-4" />
                </Button>
              )}
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          disabled={locked}
          className={cn(
            aspect,
            "group flex w-full flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed border-border-weaker bg-surface-neutral px-4 text-center transition-colors",
            "outline-none hover:border-brand-primary focus-visible:border-brand-primary disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-border-weaker",
            invalid && "border-[#FCA5A5] dark:border-error",
          )}
        >
          <span className="flex size-11 items-center justify-center rounded-full bg-brand-primary-weakest text-brand-primary">
            {isUploading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <ImagePlus className="size-5" />
            )}
          </span>
          <span className="text-sm font-semibold text-strong group-hover:text-brand-primary">
            {isUploading ? t("uploading") : t("choose")}
          </span>
          <span className="text-xs text-weaker">{t("hint")}</span>
        </button>
      )}
    </div>
  );
}
