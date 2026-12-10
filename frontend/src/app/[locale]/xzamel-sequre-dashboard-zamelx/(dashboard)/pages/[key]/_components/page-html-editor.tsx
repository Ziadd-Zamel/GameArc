"use client";

import TinyEditor from "@/components/shared/form/tiny-editor";
import { useUploadPageImage } from "../_hooks/use-store-page";

/** The page text in one language, with pictures uploaded to the store's uploads */
export default function PageHtmlEditor({
  value,
  onChange,
  lang,
}: {
  value: string;
  onChange: (html: string) => void;
  lang: "ar" | "en";
}) {
  // Upload hook
  const { uploadPageImage } = useUploadPageImage();

  return (
    <TinyEditor
      value={value}
      onChange={onChange}
      lang={lang}
      onUploadImage={uploadPageImage}
    />
  );
}
