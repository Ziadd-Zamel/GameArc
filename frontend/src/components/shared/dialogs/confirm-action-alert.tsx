"use client";

import Image from "next/image";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils/cn";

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
}: ConfirmActionAlertProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent
        className={cn(
          "max-w-md rounded-xl border-none bg-surface-raised px-0 pt-5 shadow-lg sm:max-w-md",
        )}
      >
        <AlertDialogHeader className="flex flex-col justify-center gap-4 px-5 text-center sm:place-items-center sm:text-center">
          {illustrationSrc ? (
            <div className="flex w-full justify-center sm:col-span-2">
              <Image
                src={illustrationSrc}
                alt=""
                width={300}
                height={200}
                className="max-h-full w-[200px] object-contain"
              />
            </div>
          ) : null}
          <AlertDialogTitle
            className={cn(
              "mt-5 w-full text-center! text-xl font-semibold text-strong",
            )}
          >
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-weak w-full text-center text-sm font-medium">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <Separator className="mt-4" />

        <AlertDialogFooter className="flex w-full flex-row justify-center gap-3 border-0 px-5 sm:justify-center">
          <AlertDialogCancel
            variant="ghost"
            size="lg"
            disabled={isPending}
            className="max-w-35 w-1/2 rounded-lg"
          >
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant={"default"}
            size="lg"
            disabled={isPending}
            className="max-w-35 w-1/2 rounded-lg"
            onClick={onConfirm}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
