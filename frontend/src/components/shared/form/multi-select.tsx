/* eslint-disable @typescript-eslint/no-unused-vars */
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import {
  CheckIcon,
  XCircle,
  ChevronDown,
  XIcon,
  WandSparkles,
} from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { cn } from "@/lib/utils/cn";

export interface AnimationConfig {
  badgeAnimation?: "bounce" | "pulse" | "wiggle" | "fade" | "slide" | "none";
  popoverAnimation?: "scale" | "slide" | "fade" | "flip" | "none";
  optionHoverAnimation?: "highlight" | "scale" | "glow" | "none";
  duration?: number;
  delay?: number;
}

const multiSelectTriggerVariants = cva(
  [
    "flex items-center justify-between gap-2",
    "border text-sm outline-none transition-all duration-300",
    "bg-[var(--bg-surface-neutral)] border-[var(--border-default)] text-slate-700",
    "dark:bg-[var(--bg-neutral-weakest)] dark:border-[var(--border-default)] dark:text-gray-200",
    "hover:border-[var(--border-default)] dark:hover:border-[var(--border-weak)]",
    "focus-visible:border-primary-500 focus-visible:bg-[var(--bg-surface-neutral)] focus-visible:outline-none focus-visible:ring-0",
    "dark:focus-visible:border-primary-400 dark:focus-visible:bg-[var(--bg-surface-neutral)]",
    "[&_svg]:pointer-events-auto",
    "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[var(--bg-neutral-weakest)] disabled:border-transparent",
    "dark:disabled:bg-[var(--bg-neutral-weakest)] dark:disabled:border-transparent",
  ],
  {
    variants: {
      size: {
        default: "min-h-12 rounded-full border ps-3 py-2",
        dashboard:
          "min-h-10 h-auto rounded-sm border-border-default bg-[var(--bg-surface-neutral)] px-2 py-1.5 dark:bg-[var(--bg-surface-neutral)] focus-visible:ring-1 focus-visible:ring-brand-primary",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

const multiSelectVariants = cva("m-1 transition-all duration-300 ease-in-out", {
  variants: {
    variant: {
      default:
        "border-blue-200 text-blue-700 bg-blue-50  dark:border-blue-800 dark:text-blue-300 dark:bg-blue-900/30 dark:hover:bg-blue-900/50",
      secondary:
        "border-foreground/10 bg-secondary text-secondary-foreground hover:bg-secondary/80",
      destructive:
        "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
      inverted: "inverted",
      dashboard:
        "rounded-sm border-brand-primary/20 bg-brand-primary-weakest text-brand-primary",
    },
    badgeAnimation: {
      bounce: "hover:-translate-y-1 hover:scale-110",
      pulse: "hover:animate-pulse",
      wiggle: "hover:animate-wiggle",
      fade: "hover:opacity-80",
      slide: "hover:translate-x-1",
      none: "",
    },
  },
  defaultVariants: {
    variant: "default",
    badgeAnimation: "bounce",
  },
});

interface MultiSelectOption {
  label: string;
  value: string;
  description?: string;
  avatar?: string;
  icon?: React.ComponentType<{ className?: string }>;
  disabled?: boolean;
  style?: {
    badgeColor?: string;
    iconColor?: string;
    gradient?: string;
  };
}

function MultiSelectOptionContent({
  option,
  isDashboard,
  compact = false,
}: {
  option: MultiSelectOption;
  isDashboard?: boolean;
  compact?: boolean;
}) {
  const IconComponent = option.icon;
  const showUserMeta = option.avatar !== undefined || !!option.description;
  const initial = option.label?.charAt(0)?.toUpperCase() || "?";

  return (
    <div
      className={cn(
        "flex min-w-0 items-center",
        compact ? "gap-1.5" : "min-w-0 flex-1 gap-2",
      )}
    >
      {showUserMeta ? (
        option.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={option.avatar}
            alt={option.label}
            className={cn(
              "shrink-0 rounded-full object-cover",
              compact ? "size-5" : "size-8",
            )}
          />
        ) : (
          <div
            className={cn(
              "flex shrink-0 items-center justify-center rounded-full bg-brand-primary-weakest font-semibold text-brand-primary",
              compact ? "size-5 text-[10px]" : "size-8 text-xs",
            )}
          >
            {initial}
          </div>
        )
      ) : (
        IconComponent && (
          <IconComponent
            className={cn(
              "h-4 w-4 shrink-0",
              isDashboard ? "text-weaker" : "text-slate-400",
            )}
          />
        )
      )}
      {option.description ? (
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "truncate font-medium leading-tight",
              isDashboard ? "text-strong" : "text-slate-700 dark:text-gray-200",
              compact ? "text-xs" : "text-sm",
            )}
          >
            {option.label}
          </p>
          {!compact && (
            <p
              className={cn(
                "truncate text-xs leading-tight",
                isDashboard
                  ? "text-weaker"
                  : "text-slate-400 dark:text-gray-500",
              )}
            >
              {option.description}
            </p>
          )}
        </div>
      ) : (
        <span className="truncate">{option.label}</span>
      )}
    </div>
  );
}

interface MultiSelectGroup {
  heading: string;
  options: MultiSelectOption[];
}

interface MultiSelectProps
  extends
    Omit<
      React.ButtonHTMLAttributes<HTMLButtonElement>,
      "animationConfig" | "size"
    >,
    VariantProps<typeof multiSelectVariants> {
  options: MultiSelectOption[] | MultiSelectGroup[];
  onValueChange: (value: string[]) => void;
  defaultValue?: string[];
  placeholder?: string;
  size?: "default" | "dashboard";
  animation?: number;
  animationConfig?: AnimationConfig;
  maxCount?: number;
  modalPopover?: boolean;
  asChild?: boolean;
  className?: string;
  hideSelectAll?: boolean;
  searchable?: boolean;
  /** Called when the search input changes. Use for remote search. */
  onSearchChange?: (search: string) => void;
  /** When false, options are not filtered client-side (for remote search). Default true. */
  filterOnSearch?: boolean;
  emptyIndicator?: React.ReactNode;
  autoSize?: boolean;
  singleLine?: boolean;
  popoverClassName?: string;
  disabled?: boolean;
  responsive?:
    | boolean
    | {
        mobile?: {
          maxCount?: number;
          hideIcons?: boolean;
          compactMode?: boolean;
        };
        tablet?: {
          maxCount?: number;
          hideIcons?: boolean;
          compactMode?: boolean;
        };
        desktop?: {
          maxCount?: number;
          hideIcons?: boolean;
          compactMode?: boolean;
        };
      };
  minWidth?: string;
  maxWidth?: string;
  deduplicateOptions?: boolean;
  resetOnDefaultValueChange?: boolean;
  closeOnSelect?: boolean;
}

export interface MultiSelectRef {
  reset: () => void;
  getSelectedValues: () => string[];
  setSelectedValues: (values: string[]) => void;
  clear: () => void;
  focus: () => void;
}

export const MultiSelect = React.forwardRef<MultiSelectRef, MultiSelectProps>(
  (
    {
      options,
      onValueChange,
      variant,
      defaultValue = [],
      placeholder = "Select options",
      animation = 0,
      animationConfig,
      maxCount = 3,
      modalPopover = false,
      asChild = false,
      className,
      hideSelectAll = false,
      searchable = true,
      onSearchChange,
      filterOnSearch = true,
      emptyIndicator,
      autoSize = false,
      singleLine = false,
      popoverClassName,
      disabled = false,
      responsive,
      minWidth,
      maxWidth,
      deduplicateOptions = false,
      resetOnDefaultValueChange = true,
      closeOnSelect = false,
      size = "default",
      ...props
    },
    ref,
  ) => {
    const [selectedValues, setSelectedValues] =
      React.useState<string[]>(defaultValue);
    const [isPopoverOpen, setPopoverOpenState] = React.useState(false);
    const [isAnimating, setIsAnimating] = React.useState(false);
    const [searchValue, setSearchValue] = React.useState("");
    const [politeMessage, setPoliteMessage] = React.useState("");
    const [assertiveMessage, setAssertiveMessage] = React.useState("");
    const prevSelectedCount = React.useRef(selectedValues.length);
    const prevIsOpen = React.useRef(isPopoverOpen);
    const prevSearchValue = React.useRef(searchValue);

    const announce = React.useCallback(
      (message: string, priority: "polite" | "assertive" = "polite") => {
        if (priority === "assertive") {
          setAssertiveMessage(message);
          setTimeout(() => setAssertiveMessage(""), 100);
        } else {
          setPoliteMessage(message);
          setTimeout(() => setPoliteMessage(""), 100);
        }
      },
      [],
    );

    const multiSelectId = React.useId();
    const listboxId = `${multiSelectId}-listbox`;
    const triggerDescriptionId = `${multiSelectId}-description`;
    const selectedCountId = `${multiSelectId}-count`;
    const [prevDefaultValue, setPrevDefaultValue] = React.useState<string[]>(defaultValue);

    // Dashboard styles
    const isDashboard = size === "dashboard";
    const badgeVariant =
      isDashboard && (!variant || variant === "default")
        ? "dashboard"
        : variant;

    const isGroupedOptions = React.useCallback(
      (
        opts: MultiSelectOption[] | MultiSelectGroup[],
      ): opts is MultiSelectGroup[] => {
        return opts.length > 0 && "heading" in opts[0];
      },
      [],
    );

    const arraysEqual = React.useCallback(
      (a: string[], b: string[]): boolean => {
        if (a.length !== b.length) return false;
        const sortedA = [...a].sort();
        const sortedB = [...b].sort();
        return sortedA.every((val, index) => val === sortedB[index]);
      },
      [],
    );

    // Closing the popover clears the search box (done here, not in an effect)
    const setIsPopoverOpen = React.useCallback(
      (value: React.SetStateAction<boolean>) => {
        const next = typeof value === "function" ? value(isPopoverOpen) : value;
        setPopoverOpenState(next);
        if (!next) setSearchValue("");
      },
      [isPopoverOpen],
    );

    // A new defaultValue from the parent resets the selection (React's "adjust state on prop change" pattern)
    if (resetOnDefaultValueChange && !arraysEqual(prevDefaultValue, defaultValue)) {
      setPrevDefaultValue([...defaultValue]);
      if (!arraysEqual(selectedValues, defaultValue)) setSelectedValues(defaultValue);
    }

    const resetToDefault = React.useCallback(() => {
      setSelectedValues(defaultValue);
      setIsPopoverOpen(false);
      setSearchValue("");
      onValueChange(defaultValue);
    }, [defaultValue, onValueChange, setIsPopoverOpen]);

    const buttonRef = React.useRef<HTMLButtonElement>(null);

    React.useImperativeHandle(
      ref,
      () => ({
        reset: resetToDefault,
        getSelectedValues: () => selectedValues,
        setSelectedValues: (values: string[]) => {
          setSelectedValues(values);
          onValueChange(values);
        },
        clear: () => {
          setSelectedValues([]);
          onValueChange([]);
        },
        focus: () => {
          if (buttonRef.current) {
            buttonRef.current.focus();
          }
        },
      }),
      [resetToDefault, selectedValues, onValueChange],
    );

    const [screenSize, setScreenSize] = React.useState<
      "mobile" | "tablet" | "desktop"
    >("desktop");

    React.useEffect(() => {
      if (typeof window === "undefined") return;
      const handleResize = () => {
        const width = window.innerWidth;
        if (width < 640) setScreenSize("mobile");
        else if (width < 1024) setScreenSize("tablet");
        else setScreenSize("desktop");
      };
      handleResize();
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }, []);

    const getResponsiveSettings = () => {
      if (!responsive)
        return { maxCount, hideIcons: false, compactMode: false };
      if (responsive === true) {
        const defaultResponsive = {
          mobile: { maxCount: 2, hideIcons: false, compactMode: true },
          tablet: { maxCount: 4, hideIcons: false, compactMode: false },
          desktop: { maxCount: 6, hideIcons: false, compactMode: false },
        };
        const s = defaultResponsive[screenSize];
        return {
          maxCount: s?.maxCount ?? maxCount,
          hideIcons: s?.hideIcons ?? false,
          compactMode: s?.compactMode ?? false,
        };
      }
      const s = responsive[screenSize];
      return {
        maxCount: s?.maxCount ?? maxCount,
        hideIcons: s?.hideIcons ?? false,
        compactMode: s?.compactMode ?? false,
      };
    };

    const responsiveSettings = getResponsiveSettings();

    const getBadgeAnimationClass = () => {
      if (animationConfig?.badgeAnimation) {
        switch (animationConfig.badgeAnimation) {
          case "bounce":
            return isAnimating
              ? "animate-bounce"
              : "hover:-translate-y-1 hover:scale-110";
          case "pulse":
            return "hover:animate-pulse";
          case "wiggle":
            return "hover:animate-wiggle";
          case "fade":
            return "hover:opacity-80";
          case "slide":
            return "hover:translate-x-1";
          default:
            return "";
        }
      }
      return isAnimating ? "animate-bounce" : "";
    };

    const getPopoverAnimationClass = () => {
      if (animationConfig?.popoverAnimation) {
        switch (animationConfig.popoverAnimation) {
          case "scale":
            return "animate-scaleIn";
          case "slide":
            return "animate-slideInDown";
          case "fade":
            return "animate-fadeIn";
          case "flip":
            return "animate-flipIn";
          default:
            return "";
        }
      }
      return "";
    };

    const getAllOptions = React.useCallback((): MultiSelectOption[] => {
      if (options.length === 0) return [];
      let allOptions: MultiSelectOption[];
      if (isGroupedOptions(options)) {
        allOptions = options.flatMap((group) => group.options);
      } else {
        allOptions = options;
      }
      if (deduplicateOptions) {
        const seen = new Set<string>();
        return allOptions.filter((o) => {
          if (seen.has(o.value)) return false;
          seen.add(o.value);
          return true;
        });
      }
      return allOptions;
    }, [options, deduplicateOptions, isGroupedOptions]);

    const getOptionByValue = React.useCallback(
      (value: string): MultiSelectOption | undefined =>
        getAllOptions().find((o) => o.value === value),
      [getAllOptions],
    );

    React.useEffect(() => {
      onSearchChange?.(searchValue);
    }, [searchValue, onSearchChange]);

    const filteredOptions = React.useMemo(() => {
      if (!searchable || !searchValue || !filterOnSearch) return options;
      if (options.length === 0) return [];
      if (isGroupedOptions(options)) {
        return options
          .map((group) => ({
            ...group,
            options: group.options.filter(
              (o) =>
                o.label.toLowerCase().includes(searchValue.toLowerCase()) ||
                o.value.toLowerCase().includes(searchValue.toLowerCase()) ||
                o.description
                  ?.toLowerCase()
                  .includes(searchValue.toLowerCase()),
            ),
          }))
          .filter((g) => g.options.length > 0);
      }
      return options.filter(
        (o) =>
          o.label.toLowerCase().includes(searchValue.toLowerCase()) ||
          o.value.toLowerCase().includes(searchValue.toLowerCase()) ||
          o.description?.toLowerCase().includes(searchValue.toLowerCase()),
      );
    }, [options, searchValue, searchable, filterOnSearch, isGroupedOptions]);

    const handleInputKeyDown = (
      event: React.KeyboardEvent<HTMLInputElement>,
    ) => {
      if (event.key === "Enter") {
        setIsPopoverOpen(true);
      } else if (event.key === "Backspace" && !event.currentTarget.value) {
        const newSelectedValues = [...selectedValues];
        newSelectedValues.pop();
        setSelectedValues(newSelectedValues);
        onValueChange(newSelectedValues);
      }
    };

    const toggleOption = (optionValue: string) => {
      if (disabled) return;
      const option = getOptionByValue(optionValue);
      if (option?.disabled) return;
      const newSelectedValues = selectedValues.includes(optionValue)
        ? selectedValues.filter((v) => v !== optionValue)
        : [...selectedValues, optionValue];
      setSelectedValues(newSelectedValues);
      onValueChange(newSelectedValues);
      if (closeOnSelect) setIsPopoverOpen(false);
    };

    const handleClear = () => {
      if (disabled) return;
      setSelectedValues([]);
      onValueChange([]);
    };

    const handleTogglePopover = () => {
      if (disabled) return;
      setIsPopoverOpen((prev) => !prev);
    };

    const clearExtraOptions = () => {
      if (disabled) return;
      const newSelectedValues = selectedValues.slice(
        0,
        responsiveSettings.maxCount,
      );
      setSelectedValues(newSelectedValues);
      onValueChange(newSelectedValues);
    };

    const toggleAll = () => {
      if (disabled) return;
      const allOptions = getAllOptions().filter((o) => !o.disabled);
      if (selectedValues.length === allOptions.length) {
        handleClear();
      } else {
        const allValues = allOptions.map((o) => o.value);
        setSelectedValues(allValues);
        onValueChange(allValues);
      }
      if (closeOnSelect) setIsPopoverOpen(false);
    };



    const getWidthConstraints = () => ({
      minWidth: minWidth || (screenSize === "mobile" ? "0px" : "200px"),
      maxWidth: maxWidth || "100%",
      width: autoSize ? "auto" : "100%",
    });

    const widthConstraints = getWidthConstraints();

    return (
      <>
        <div className="sr-only">
          <div aria-live="polite" aria-atomic="true" role="status">
            {politeMessage}
          </div>
          <div aria-live="assertive" aria-atomic="true" role="alert">
            {assertiveMessage}
          </div>
        </div>

        <Popover
          open={isPopoverOpen}
          onOpenChange={setIsPopoverOpen}
          modal={modalPopover}
        >
          <div id={triggerDescriptionId} className="sr-only">
            Multi-select dropdown. Use arrow keys to navigate, Enter to select,
            and Escape to close.
          </div>
          <div id={selectedCountId} className="sr-only" aria-live="polite">
            {selectedValues.length === 0
              ? "No options selected"
              : `${selectedValues.length} option${selectedValues.length === 1 ? "" : "s"} selected`}
          </div>

          <PopoverTrigger asChild>
            <button
              ref={buttonRef}
              {...props}
              onClick={handleTogglePopover}
              disabled={disabled}
              role="combobox"
              aria-expanded={isPopoverOpen}
              aria-haspopup="listbox"
              aria-controls={isPopoverOpen ? listboxId : undefined}
              aria-describedby={`${triggerDescriptionId} ${selectedCountId}`}
              className={cn(
                multiSelectTriggerVariants({ size }),
                // Width
                autoSize ? "w-auto" : "w-full",
                // Responsive overrides (default size only)
                size === "default" &&
                  responsiveSettings.compactMode &&
                  "min-h-8 text-sm",
                size === "default" &&
                  screenSize === "mobile" &&
                  "min-h-12 text-base",
                className,
              )}
              style={{
                ...widthConstraints,
                maxWidth: `min(${widthConstraints.maxWidth}, 100%)`,
              }}
            >
              {selectedValues.length > 0 ? (
                <div className="flex w-full min-w-0 items-start justify-between gap-2">
                  <div
                    className={cn(
                      "flex min-w-0 flex-1 items-center gap-1",
                      singleLine
                        ? "multiselect-singleline-scroll overflow-x-auto"
                        : "flex-wrap",
                    )}
                  >
                    {selectedValues
                      .slice(0, responsiveSettings.maxCount)
                      .map((value) => {
                        const option = getOptionByValue(value);
                        if (!option) return null;
                        return (
                          <Badge
                            key={value}
                            className={cn(
                              getBadgeAnimationClass(),
                              multiSelectVariants({ variant: badgeVariant }),
                              isDashboard
                                ? "m-0.5 max-w-full rounded-sm text-xs font-medium"
                                : "rounded-xl text-xs font-medium",
                              singleLine && "shrink-0 whitespace-nowrap",
                              "[&>svg]:pointer-events-auto",
                            )}
                            style={{
                              animationDuration: `${animationConfig?.duration || animation}s`,
                            }}
                          >
                            <MultiSelectOptionContent
                              option={option}
                              isDashboard={isDashboard}
                              compact
                            />
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={(event) => {
                                event.stopPropagation();
                                toggleOption(value);
                              }}
                              onKeyDown={(event) => {
                                if (
                                  event.key === "Enter" ||
                                  event.key === " "
                                ) {
                                  event.preventDefault();
                                  event.stopPropagation();
                                  toggleOption(value);
                                }
                              }}
                              aria-label={`Remove ${option.label}`}
                              className={cn(
                                "-m-0.5 ml-2 h-4 w-4 shrink-0 cursor-pointer rounded-sm p-0.5",
                                isDashboard
                                  ? "hover:bg-brand-primary/15"
                                  : "hover:bg-blue-200 dark:hover:bg-blue-800",
                              )}
                            >
                              <XCircle className="h-3 w-3" />
                            </div>
                          </Badge>
                        );
                      })
                      .filter(Boolean)}
                    {selectedValues.length > responsiveSettings.maxCount && (
                      <Badge
                        className={cn(
                          "text-xs font-medium",
                          isDashboard
                            ? "m-0.5 rounded-sm border-border-default bg-surface-neutral text-weak"
                            : "rounded-xl border-slate-200 bg-slate-100 text-slate-600 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300",
                          singleLine && "shrink-0 whitespace-nowrap",
                        )}
                      >
                        {`+ ${selectedValues.length - responsiveSettings.maxCount} more`}
                        <XCircle
                          className="ml-2 h-4 w-4 cursor-pointer"
                          onClick={(event) => {
                            event.stopPropagation();
                            clearExtraOptions();
                          }}
                        />
                      </Badge>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center self-center">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleClear();
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          event.stopPropagation();
                          handleClear();
                        }
                      }}
                      aria-label="Clear all"
                      className={cn(
                        "mx-2 flex h-4 w-4 cursor-pointer items-center justify-center",
                        isDashboard
                          ? "text-weaker hover:text-strong"
                          : "text-slate-400 hover:text-slate-600 dark:text-gray-500 dark:hover:text-gray-300",
                      )}
                    >
                      <XIcon className="h-4 w-4" />
                    </div>
                    <Separator
                      orientation="vertical"
                      className={cn(
                        "flex self-center",
                        isDashboard
                          ? "h-4 bg-border-weakest"
                          : "h-full min-h-6",
                      )}
                    />
                    <ChevronDown
                      className={cn(
                        "mx-2 h-4 cursor-pointer",
                        isDashboard
                          ? "size-3 text-weaker"
                          : "text-slate-400 dark:text-gray-500",
                      )}
                    />
                  </div>
                </div>
              ) : (
                <div className="mx-auto flex w-full items-center justify-between">
                  <span
                    className={cn(
                      "mx-3 text-sm",
                      isDashboard
                        ? "text-weaker"
                        : "text-slate-400 dark:text-gray-500",
                    )}
                  >
                    {placeholder}
                  </span>
                  <ChevronDown
                    className={cn(
                      "mx-2 h-4 cursor-pointer",
                      isDashboard
                        ? "size-3 text-weaker"
                        : "text-slate-400 dark:text-gray-500",
                    )}
                  />
                </div>
              )}
            </button>
          </PopoverTrigger>

          <PopoverContent
            id={listboxId}
            role="listbox"
            aria-multiselectable="true"
            className={cn(
              "overflow-hidden p-0 shadow-md",
              isDashboard
                ? "rounded-sm border border-border-default bg-[var(--bg-surface-neutral)] dark:border-[var(--border-default)] dark:bg-[var(--bg-surface-neutral)]"
                : "rounded-2xl border-2 border-slate-200 shadow-lg dark:border-gray-600 dark:bg-gray-800",
              getPopoverAnimationClass(),
              popoverClassName,
            )}
            style={{
              width: "var(--radix-popover-trigger-width)",
              animationDuration: `${animationConfig?.duration || animation}s`,
              maxHeight: screenSize === "mobile" ? "70vh" : "60vh",
            }}
            align="start"
            onEscapeKeyDown={() => setIsPopoverOpen(false)}
          >
            <Command
              className={cn(
                isDashboard
                  ? "bg-[var(--bg-surface-neutral)] text-strong dark:bg-[var(--bg-surface-neutral)] [&_[data-slot=command-input-wrapper]]:border-b-0"
                  : "dark:bg-gray-800",
              )}
              shouldFilter={filterOnSearch}
            >
              {searchable && (
                <CommandInput
                  placeholder="Search..."
                  onKeyDown={handleInputKeyDown}
                  value={searchValue}
                  onValueChange={setSearchValue}
                  className={cn(
                    "rounded-none",
                    isDashboard
                      ? "border-border-default text-sm text-strong placeholder:text-weaker"
                      : "border-slate-200 dark:border-gray-600",
                  )}
                />
              )}
              <CommandList className="max-h-[40vh] overflow-y-auto">
                <CommandEmpty
                  className={cn(
                    "py-4 text-center text-sm",
                    isDashboard
                      ? "text-weaker"
                      : "text-slate-400 dark:text-gray-500",
                  )}
                >
                  {emptyIndicator || "لا يوجد نتائج"}
                </CommandEmpty>

                {!hideSelectAll && !searchValue && (
                  <CommandGroup>
                    <CommandItem
                      key="all"
                      onSelect={toggleAll}
                      className={cn(
                        "mx-1 my-0.5 cursor-pointer",
                        isDashboard
                          ? "rounded-sm text-sm text-strong hover:bg-brand-primary-weakest data-[selected=true]:bg-brand-primary-weakest"
                          : "mx-1 my-0.5 rounded-xl text-slate-700 hover:bg-slate-100 dark:text-gray-200 dark:hover:bg-gray-700",
                      )}
                    >
                      <div
                        className={cn(
                          "mr-2 flex h-4 w-4 items-center justify-center border-2",
                          isDashboard
                            ? "rounded-sm border-brand-primary"
                            : "rounded-sm border-blue-500",
                          selectedValues.length ===
                            getAllOptions().filter((o) => !o.disabled).length
                            ? isDashboard
                              ? "bg-brand-primary text-white"
                              : "bg-blue-500 text-white"
                            : "opacity-50 [&_svg]:invisible",
                        )}
                      >
                        <CheckIcon className="h-3 w-3 text-white" />
                      </div>
                      <span>(اختر الكل)</span>
                    </CommandItem>
                  </CommandGroup>
                )}

                {isGroupedOptions(filteredOptions) ? (
                  filteredOptions.map((group) => (
                    <CommandGroup key={group.heading} heading={group.heading}>
                      {group.options.map((option) => {
                        const isSelected = selectedValues.includes(
                          option.value,
                        );
                        return (
                          <CommandItem
                            key={option.value}
                            onSelect={() => toggleOption(option.value)}
                            disabled={option.disabled}
                            className={cn(
                              "mx-1 my-0.5 cursor-pointer",
                              isDashboard
                                ? "rounded-sm text-sm text-strong hover:bg-brand-primary-weakest data-[selected=true]:bg-brand-primary-weakest"
                                : "rounded-xl text-slate-700 hover:bg-slate-100 dark:text-gray-200 dark:hover:bg-gray-700",
                              option.disabled &&
                                "cursor-not-allowed opacity-50",
                            )}
                          >
                            <div
                              className={cn(
                                "mr-2 flex h-4 w-4 items-center justify-center border-2",
                                isDashboard
                                  ? "rounded-sm border-brand-primary"
                                  : "rounded-sm border-blue-500",
                                isSelected
                                  ? isDashboard
                                    ? "bg-brand-primary text-white"
                                    : "bg-blue-500 text-white"
                                  : "opacity-50 [&_svg]:invisible",
                              )}
                            >
                              <CheckIcon className="h-3 w-3 text-white" />
                            </div>
                            <MultiSelectOptionContent
                              option={option}
                              isDashboard={isDashboard}
                            />
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  ))
                ) : (
                  <CommandGroup>
                    {(filteredOptions as MultiSelectOption[]).map((option) => {
                      const isSelected = selectedValues.includes(option.value);
                      return (
                        <CommandItem
                          key={option.value}
                          onSelect={() => toggleOption(option.value)}
                          disabled={option.disabled}
                          className={cn(
                            "mx-1 my-0.5 cursor-pointer",
                            isDashboard
                              ? "rounded-sm text-sm text-strong hover:bg-brand-primary-weakest data-[selected=true]:bg-brand-primary-weakest"
                              : "rounded-xl text-slate-700 hover:bg-slate-100 dark:text-gray-200 dark:hover:bg-gray-700",
                            option.disabled && "cursor-not-allowed opacity-50",
                          )}
                        >
                          <div
                            className={cn(
                              "mr-2 flex h-4 w-4 items-center justify-center border-2",
                              isDashboard
                                ? "rounded-sm border-brand-primary"
                                : "rounded-sm border-blue-500",
                              isSelected
                                ? isDashboard
                                  ? "bg-brand-primary text-white"
                                  : "bg-blue-500 text-white"
                                : "opacity-50 [&_svg]:invisible",
                            )}
                          >
                            <CheckIcon className="h-3 w-3 text-white" />
                          </div>
                          <MultiSelectOptionContent
                            option={option}
                            isDashboard={isDashboard}
                          />
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                )}

                <CommandSeparator
                  className={cn(
                    isDashboard
                      ? "hidden"
                      : "bg-slate-200 dark:bg-gray-600",
                  )}
                />
                <CommandGroup>
                  <div className="flex items-center justify-between">
                    {selectedValues.length > 0 && (
                      <>
                        <CommandItem
                          onSelect={handleClear}
                          className={cn(
                            "mx-1 my-0.5 flex-1 cursor-pointer justify-center",
                            isDashboard
                              ? "rounded-sm text-sm text-weak hover:bg-brand-primary-weakest data-[selected=true]:bg-brand-primary-weakest"
                              : "rounded-xl text-slate-600 hover:bg-slate-100 dark:text-gray-300 dark:hover:bg-gray-700",
                          )}
                        >
                          مسح الكل
                        </CommandItem>
                        <Separator
                          orientation="vertical"
                          className={cn(
                            "flex h-full min-h-6",
                            isDashboard
                              ? "bg-border-weakest"
                              : "bg-slate-200 dark:bg-gray-600",
                          )}
                        />
                      </>
                    )}
                    <CommandItem
                      onSelect={() => setIsPopoverOpen(false)}
                      className={cn(
                        "mx-1 my-0.5 max-w-full flex-1 cursor-pointer justify-center",
                        isDashboard
                          ? "rounded-sm text-sm font-medium text-brand-primary hover:bg-brand-primary-weakest data-[selected=true]:bg-brand-primary-weakest"
                          : "rounded-xl text-slate-600 hover:bg-slate-100 dark:text-gray-300 dark:hover:bg-gray-700",
                      )}
                    >
                      غلق
                    </CommandItem>
                  </div>
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>

          {animation > 0 && selectedValues.length > 0 && (
            <WandSparkles
              className={cn(
                "text-foreground bg-background my-2 h-3 w-3 cursor-pointer",
                isAnimating ? "" : "text-muted-foreground",
              )}
              onClick={() => setIsAnimating(!isAnimating)}
            />
          )}
        </Popover>
      </>
    );
  },
);

MultiSelect.displayName = "MultiSelect";
export type { MultiSelectOption, MultiSelectGroup, MultiSelectProps };
