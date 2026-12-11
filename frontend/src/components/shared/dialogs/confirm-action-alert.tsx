"use client";

import { CircleHelp } from "lucide-react";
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

export type ConfirmActionAlertProps = {
  children: React.ReactNode;
  title: React.ReactNode;
  description: React.ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  isPending?: boolean;
  illustrationSrc?: string;
  confirmVariant?: "default" | "danger";
  titleClassName?: string;
};

export function ConfirmActionAlert({
  children,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  isPending = false,
  illustrationSrc,
  confirmVariant = "default",
  titleClassName,
}: ConfirmActionAlertProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          {illustrationSrc ? (
            <Image
              src={illustrationSrc}
              alt=""
              width={200}
              height={140}
              className="mb-2 w-44 object-contain"
            />
          ) : (
            <AlertDialogMedia
              tone={confirmVariant === "danger" ? "danger" : "brand"}
            >
              <CircleHelp />
            </AlertDialogMedia>
          )}
          <AlertDialogTitle className={titleClassName}>
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel size="lg" disabled={isPending}>
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant={confirmVariant}
            size="lg"
            disabled={isPending}
            onClick={onConfirm}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
