import * as React from "react";

/*
 * The header of the checkout's and the order page's cards: the card's icon on a lime tile and its title (with a short line under it), over a hairline.
 * The icons are drawn for them in two tones (a light shape with solid details), in the text colour.
 */
type Icon = React.ComponentType<{ className?: string }>;

function Svg({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/** A shopping bag with a gamepad's buttons on it */
export const OrderIcon: Icon = ({ className }) => (
  <Svg className={className}>
    <path
      d="M5.9 8h12.2a1.6 1.6 0 0 1 1.6 1.45l.85 9.3a2.5 2.5 0 0 1-2.5 2.75H5.95a2.5 2.5 0 0 1-2.5-2.75l.85-9.3A1.6 1.6 0 0 1 5.9 8Z"
      fill="currentColor"
      fillOpacity="0.22"
    />
    <path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2" />
    <path d="M9 12.7v4M7 14.7h4" />
    <circle cx="14.2" cy="16" r="1.15" fill="currentColor" stroke="none" />
    <circle cx="16.6" cy="13.5" r="1.15" fill="currentColor" stroke="none" />
  </Svg>
);

/** A player's card: a person beside their details */
export const DetailsIcon: Icon = ({ className }) => (
  <Svg className={className}>
    <rect x="2.4" y="4.4" width="19.2" height="15.2" rx="3.4" fill="currentColor" fillOpacity="0.22" />
    <circle cx="8.4" cy="9.9" r="2.1" fill="currentColor" stroke="none" />
    <path d="M4.9 16.3a3.5 3.5 0 0 1 7 0Z" fill="currentColor" stroke="none" />
    <path d="M14.8 10h3.4M14.8 14h2.2" />
  </Svg>
);

/** A payment card with a lock on its corner */
export const PaymentIcon: Icon = ({ className }) => (
  <Svg className={className}>
    <path d="M11 18.4H5.2a2.9 2.9 0 0 1-2.9-2.9V7.1a2.9 2.9 0 0 1 2.9-2.9h13.6a2.9 2.9 0 0 1 2.9 2.9v2.4M2.3 9h19.4M6 14.2h3" />
    <rect x="13.4" y="15.4" width="8.2" height="6.2" rx="1.7" fill="currentColor" stroke="none" />
    <path d="M15.3 15.4v-1.2a2.2 2.2 0 0 1 4.4 0v1.2" />
  </Svg>
);

export function CardHeader({
  id,
  icon: Icon,
  title,
  text,
}: {
  id: string;
  icon: Icon;
  title: string;
  text?: string;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-divider pb-3.5">
      <span
        aria-hidden
        className="grid size-10 flex-none place-items-center rounded-[12px] bg-lime text-navy"
      >
        <Icon className="size-6" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 id={id} className="font-heading text-[18px] leading-snug font-bold text-fg-strong">
          {title}
        </h2>
        {text ? <p className="text-[13px] text-fg-muted">{text}</p> : null}
      </div>
    </div>
  );
}
