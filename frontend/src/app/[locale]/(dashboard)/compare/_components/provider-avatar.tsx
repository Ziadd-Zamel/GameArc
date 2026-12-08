import { cn } from "@/lib/utils/cn";

/** The provider's initial in a round badge */
export default function ProviderAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-primary-weakest text-[11px] font-bold uppercase text-brand-primary",
        className,
      )}
    >
      {name.charAt(0)}
    </span>
  );
}
