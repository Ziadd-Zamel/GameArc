"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils/cn";

type Server = { label: string; value: string };

/** The game's servers as a searchable list, so the buyer picks one instead of typing it */
export default function ServerPicker({
  id,
  servers,
  value,
  onChange,
}: {
  id: string;
  servers: Server[];
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useTranslations("StorePreview");
  const [open, setOpen] = useState(false);
  const current = servers.find((s) => s.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          <span className={cn("truncate", !current && "text-weaker")}>
            {current ? current.label : t("server_pick")}
          </span>
          <ChevronsUpDown className="size-4 shrink-0 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-(--radix-popover-trigger-width) p-0"
        align="start"
      >
        <Command>
          <CommandInput placeholder={t("server_search")} />
          <CommandList>
            <CommandEmpty>{t("server_none")}</CommandEmpty>
            {servers.map((s) => (
              <CommandItem
                key={s.value}
                value={`${s.label} ${s.value}`}
                onSelect={() => {
                  onChange(s.value);
                  setOpen(false);
                }}
              >
                <Check
                  className={cn(
                    "size-4",
                    s.value === value ? "opacity-100" : "opacity-0",
                  )}
                />
                {s.label}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
