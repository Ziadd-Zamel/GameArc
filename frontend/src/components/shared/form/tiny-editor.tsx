"use client";

import { Editor } from "@tinymce/tinymce-react";
import { useTheme } from "next-themes";

/**
 * Rich text editor (TinyMCE, served from /public/tinymce under its GPL licence: no cloud key, nothing loaded
 * from outside). Copied from Acwady's admin TinyEditor. The API cleans the HTML again on save.
 */
export default function TinyEditor({
  value,
  onChange,
  lang,
  onUploadImage,
  height = 480,
}: {
  value: string;
  onChange: (html: string) => void;
  /** The text's language: sets the direction (Arabic right to left) */
  lang: "ar" | "en";
  /** Uploads a pasted or picked picture and returns its URL. Without it, pictures can only be linked */
  onUploadImage?: (file: File) => Promise<string>;
  height?: number;
}) {
  // Theme
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const dir = lang === "ar" ? "rtl" : "ltr";

  return (
    <Editor
      // A new editor when the theme or language changes: TinyMCE reads its skin and direction once
      key={`${resolvedTheme}-${lang}`}
      licenseKey="gpl"
      tinymceScriptSrc="/tinymce/tinymce.min.js"
      value={value}
      onEditorChange={(html) => onChange(html)}
      init={{
        base_url: "/tinymce",
        suffix: ".min",
        height,
        min_height: 320,
        resize: true,
        menubar: false,
        branding: false,
        promotion: false,
        language: lang === "ar" ? "ar" : undefined,
        directionality: dir,
        skin: isDark ? "oxide-dark" : "oxide",
        content_css: isDark ? "dark" : "default",
        forced_root_block: "p",
        forced_root_block_attrs: { dir },
        // What the API keeps: headings from h2 (the page title is the h1), lists, links, tables, pictures
        block_formats:
          "Paragraph=p; Heading=h2; Subheading=h3; Small heading=h4",
        plugins: [
          "link",
          "image",
          "lists",
          "table",
          "code",
          "fullscreen",
          "wordcount",
          "directionality",
        ],
        toolbar:
          "undo redo | blocks | bold italic underline | alignleft aligncenter alignright alignjustify | " +
          "bullist numlist | ltr rtl | link image table | removeformat | code fullscreen",
        link_default_target: "_blank",
        link_assume_external_targets: "https",
        content_style: `
          body {
            direction: ${dir};
            font-family: Cairo, ui-sans-serif, system-ui, sans-serif;
            font-size: 15px;
            line-height: 1.7;
          }
        `,
        // Pictures go to our uploads (JPEG, PNG or WebP, 2 MB, as the API accepts)
        automatic_uploads: Boolean(onUploadImage),
        paste_data_images: Boolean(onUploadImage),
        images_file_types: "jpg,jpeg,png,webp",
        images_upload_handler: onUploadImage
          ? async (blobInfo) => {
              const file = new File(
                [blobInfo.blob()],
                blobInfo.filename() || "image.png",
                {
                  type: blobInfo.blob().type,
                },
              );
              return onUploadImage(file);
            }
          : undefined,
      }}
    />
  );
}
