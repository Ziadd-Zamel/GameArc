"use client";

import { Copy, Eye, MessageSquare, Package, Plug } from "lucide-react";
import type { MouseEventHandler } from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

type EditButtonProps = {
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
  className?: string;
};

export function EditButton({ onClick, disabled, title, className }: EditButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      title={title}
      size={"icon-md"}
      variant={"ghost"}
      className={cn("rounded-md", className)}
    >
      <FiEdit className="size-4" />
    </Button>
  );
}

type ConnectButtonProps = {
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
  className?: string;
};

export function ConnectButton({ onClick, disabled, title, className }: ConnectButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      title={title}
      size={"icon-md"}
      variant={"ghost"}
      className={cn("rounded-md", className)}
    >
      <Plug className="size-4" />
    </Button>
  );
}

type DeleteButtonProps = {
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  title?: string;
  className?: string;
};

export function DeleteButton({ onClick, disabled, title, className }: DeleteButtonProps) {
  return (
    <Button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      size={"icon-md"}
      variant={"ghost"}
      className={cn(
        "rounded-md bg-red-weakest hover:bg-red-weak text-error hover:text-error",
        className,
      )}
    >
      <FiTrash2 className="size-4" />
    </Button>
  );
}

type ViewButtonProps = {
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
  className?: string;
};

export function ViewButton({ onClick, disabled, title, className }: ViewButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      title={title}
      size={"icon-md"}
      variant={"ghost"}
      className={cn("rounded-md", className)}
    >
      <Eye className="size-4" />
    </Button>
  );
}

type DuplicateButtonProps = {
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
  className?: string;
};

export function DuplicateButton({ onClick, disabled, title, className }: DuplicateButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      title={title}
      size={"icon-md"}
      variant={"ghost"}
      className={cn("rounded-md", className)}
    >
      <Copy className="size-4" />
    </Button>
  );
}

type ProductsViewButtonProps = {
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
  className?: string;
};

export function ProductsViewButton({
  onClick,
  disabled,
  title,
  className,
}: ProductsViewButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      title={title}
      size="icon-md"
      variant="ghost"
      className={cn("rounded-md", className)}
    >
      <Package className="size-4" />
    </Button>
  );
}

type CommentViewButtonProps = {
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
  className?: string;
};

export function CommentViewButton({ onClick, disabled, title, className }: CommentViewButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      title={title}
      size="icon-md"
      variant="ghost"
      className={cn("rounded-md", className)}
    >
      <MessageSquare className="size-4" />
    </Button>
  );
}
