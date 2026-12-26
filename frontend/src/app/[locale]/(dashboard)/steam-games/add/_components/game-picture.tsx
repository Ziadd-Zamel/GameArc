import { cn } from "@/lib/utils/cn";

/** Steam's own wide picture of a game */
export default function GamePicture({ url, className }: { url: string | null; className?: string }) {
  if (!url) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Steam's own picture, already small
    <img
      src={url}
      alt=""
      loading="lazy"
      className={cn(
        "aspect-[460/215] shrink-0 rounded-lg object-cover ring-1 ring-border-default",
        className,
      )}
    />
  );
}
