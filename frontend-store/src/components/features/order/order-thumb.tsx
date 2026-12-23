import { cn } from "cn";

/**
 * The product's picture beside an order (checkout, the order page, the order lists). The picture keeps its own shape
 * and has no tile behind it: gift cards are upright, and in a square tile they had empty bands on both sides.
 */
export function OrderThumb({ src, gift, className }: { src: string; gift?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small thumbnail from the image host, its shape isn't known
    <img
      src={src}
      alt=""
      className={cn(
        "w-auto flex-none object-contain",
        gift ? "h-[84px] rounded-[8px] shadow-md" : "h-16 rounded-[12px]",
        className,
      )}
    />
  );
}
