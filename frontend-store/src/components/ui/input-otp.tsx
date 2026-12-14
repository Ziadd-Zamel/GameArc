"use client"

import * as React from "react"
import { cn } from "cn"
import { OTPInput, OTPInputContext } from "input-otp"
import { MinusIcon } from "lucide-react"

function InputOTP({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
}) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        "cn-input-otp flex w-max max-w-full items-center gap-2 has-disabled:opacity-55 max-[379px]:gap-1.5",
        containerClassName
      )}
      spellCheck={false}
      dir="ltr"
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      dir="ltr"
      className={cn(
        "flex min-w-0 max-w-full items-center gap-2 max-[379px]:gap-1.5",
        className
      )}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        "relative grid h-[50px] w-11 min-w-0 shrink place-items-center rounded-[12px] bg-field text-[22px] font-bold text-fg-strong tabular-nums outline-none transition-[box-shadow] duration-(--duration-fast) max-[379px]:h-[52px] max-[379px]:w-[42px] data-[active=true]:z-10 data-[active=true]:shadow-[inset_0_0_0_2px_var(--focus-ring)] aria-invalid:shadow-[inset_0_0_0_1.5px_var(--danger)] data-[active=true]:aria-invalid:shadow-[inset_0_0_0_2px_var(--danger)]",
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-6 w-0.5 animate-caret-blink bg-royal duration-1000 dark:bg-focus-ring" />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-separator"
      className="flex items-center text-field-muted [&_svg:not([class*='size-'])]:size-4"
      role="separator"
      {...props}
    >
      <MinusIcon
      />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
