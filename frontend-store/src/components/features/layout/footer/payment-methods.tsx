/*
 * The payment methods the store takes, as small white badges in each brand's colour: Vodafone Cash, Orange Cash and
 * InstaPay. These are name badges, not the official logos; to use the logos, put their files in public/payments/
 * and swap the mark for an <Image>.
 */
const METHODS = [
  { name: "Vodafone Cash", mark: <span className="size-3 rounded-full bg-[#e60000]" />, text: "text-[#e60000]" },
  { name: "Orange Cash", mark: <span className="size-3 rounded-[3px] bg-[#ff7900]" />, text: "text-[#111]" },
  { name: "InstaPay", mark: <span className="size-3 rotate-45 rounded-[3px] bg-[#6a1b9a]" />, text: "text-[#4a148c]" },
] as const

export default function PaymentMethods({ label }: { label: string }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 md:justify-end">
      <p className="text-[13px] text-white/70">{label}</p>
      <ul className="flex flex-wrap items-center justify-center gap-2">
        {METHODS.map((m) => (
          <li key={m.name}>
            <span dir="ltr" className="inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-white px-2.5 shadow-[0_4px_12px_-8px_rgb(0_0_0/0.6)]">
              <span aria-hidden className="flex items-center">
                {m.mark}
              </span>
              <span className={`text-[12px] font-extrabold tracking-tight whitespace-nowrap ${m.text}`}>{m.name}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
