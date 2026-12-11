"use client";

import { Trash2 } from "lucide-react";
import Image from "next/image";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils/cn";

export type DeleteConfirmAlertProps = {
  children: React.ReactNode;
  title: React.ReactNode;
  description: React.ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  isPending?: boolean;
  illustrationSrc?: string;
  /** Replaces the trash icon; pass null for no media */
  media?: React.ReactNode | null;
  contentClassName?: string;
  confirmClassName?: string;
  cancelClassName?: string;
};

export function DeleteConfirmAlert({
  children,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  isPending = false,
  illustrationSrc,
  media,
  contentClassName,
  confirmClassName,
  cancelClassName,
}: DeleteConfirmAlertProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className={contentClassName}>
        <AlertDialogHeader>
          {illustrationSrc ? (
            <Image
              src={illustrationSrc}
              alt=""
              width={200}
              height={140}
              className="mb-2 w-44 object-contain"
            />
          ) : media === undefined ? (
            <AlertDialogMedia tone="danger">
              <Trash2 />
            </AlertDialogMedia>
          ) : (
            media
          )}
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            size="lg"
            disabled={isPending}
            className={cancelClassName}
          >
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant="danger"
            size="lg"
            disabled={isPending}
            className={cn(confirmClassName)}
            onClick={onConfirm}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
