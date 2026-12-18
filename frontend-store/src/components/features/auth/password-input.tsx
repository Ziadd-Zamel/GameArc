"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";

/* Password: one field with a show/hide toggle inside it. The value is always typed left to right; while empty, an
   Arabic placeholder reads in the page direction. */
function PasswordInput({
  labels,
  defaultVisible = false,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type"> & {
  labels: { show: string; hide: string };
  defaultVisible?: boolean;
}) {
  const [visible, setVisible] = React.useState(defaultVisible);
  return (
    <InputGroup className={className}>
      <InputGroupInput
        type={visible ? "text" : "password"}
        dir="ltr"
        autoCapitalize="off"
        spellCheck={false}
        {...props}
        className="rtl:placeholder-shown:[direction:rtl]"
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          aria-label={visible ? labels.hide : labels.show}
          aria-pressed={visible}
          disabled={props.disabled}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}

export { PasswordInput };
