import Image from "next/image";
import { cn } from "@/lib/utils/cn";

/** Image-first game tile for store grids: 4:5 art, name under it, optional corner tag. */
export default function GameTile({
  name,
  image,
  tag,
  tagTone = "deal",
  href,
  className,
}: {
  name: string;
  image: string;
  tag?: string;
  /** deal = lime (discounts), new = royal */
  tagTone?: "deal" | "new";
  href?: string;
  className?: string;
}) {
  const Wrapper = href ? "a" : "div";
  return (
    <Wrapper
      href={href}
      className={cn("group block w-full outline-none", className)}
    >
      <div className="relative aspect-4/5 overflow-hidden rounded-lg bg-surface-neutral">
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1024px) 200px, 45vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none"
        />
        {tag ? (
          <span
            // Number-only tags such as "-10%" must read left to right even on Arabic pages
            dir={/^[\d\s%+\-.]+$/.test(tag) ? "ltr" : undefined}
            className={cn(
              "absolute top-2 start-2 rounded-full px-2.5 py-0.5 text-xs font-bold",
              tagTone === "deal"
                ? "bg-cta text-on-cta"
                : "bg-primary-500 text-white",
            )}
          >
            {tag}
          </span>
        ) : null}
      </div>
      <p className="mt-2.5 line-clamp-2 text-[15px] leading-snug font-semibold text-strong group-hover:text-brand-primary">
        {name}
      </p>
    </Wrapper>
  );
}
