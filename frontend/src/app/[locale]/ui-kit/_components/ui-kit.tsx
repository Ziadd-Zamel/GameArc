"use client";

import {
  Copy,
  Inbox,
  Mail,
  MoreHorizontal,
  Moon,
  Package,
  Pencil,
  Plus,
  Search,
  Sun,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { type ReactNode, useEffect, useState } from "react";
import { Toast, toast } from "@/components/ui/toast";
import BrandLogo from "@/components/shared/brand-logo";
import EmptyState from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { TableBuilder } from "@/components/shared/table/table-builder";
import StoreShowcase from "./store-showcase";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Alert } from "@/components/ui/alert";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { TableCell, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ---------- data shown on the page ---------- */

const BRAND = [
  { name: "Navy", hex: "#0B1F3D", use: "النصوص الرئيسية، الهيدر" },
  { name: "Royal Blue", hex: "#2E6FD6", use: "الروابط، التحديد، التركيز" },
  { name: "Lime", hex: "#B6E63E", use: "زر الشراء الرئيسي فقط" },
  { name: "Teal", hex: "#00A88E", use: "النجاح" },
  { name: "Deep Blue", hex: "#0A2D5B", use: "خلفيات تسويقية" },
  { name: "Off White", hex: "#F8FAFC", use: "خلفية الصفحة" },
];

const ROLES: { group: string; items: [string, string][] }[] = [
  {
    group: "الخلفيات",
    items: [
      ["--bg-surface-base", "خلفية الصفحة · bg-surface-base"],
      ["--bg-surface-raised", "البطاقات · bg-surface-raised"],
      ["--bg-surface-neutral", "الحقول والمناطق الهادئة · bg-surface-neutral"],
      ["--bg-brand-primary-weakest", "تحديد خفيف · bg-brand-primary-weakest"],
      ["--ds-bg-header", "هيدر المتجر · bg-header"],
    ],
  },
  {
    group: "النصوص",
    items: [
      ["--text-strong", "عناوين وأسعار · text-strong"],
      ["--text-weak", "نص أساسي · text-weak"],
      ["--text-weaker", "نص ثانوي وتلميحات · text-weaker"],
      ["--text-brand-primary", "روابط · text-brand-primary"],
      ["--text-disabled", "معطّل · text-disabled"],
    ],
  },
  {
    group: "الحدود",
    items: [
      ["--border-default", "حدود البطاقات والحقول · border-border-default"],
      ["--border-weaker", "حد عند المرور · border-border-weaker"],
      ["--border-weak", "مربعات الاختيار · border-border-weak"],
      ["--color-primary-500", "حد التركيز · primary-500"],
    ],
  },
  {
    group: "الحالات",
    items: [
      ["--text-success", "نجاح · text-success"],
      ["--bg-success-weakest", "خلفية نجاح · bg-success-weakest"],
      ["--text-warning", "تنبيه · text-warning"],
      ["--bg-warning-weakest", "خلفية تنبيه · bg-warning-weakest"],
      ["--text-error", "خطأ · text-error"],
      ["--bg-red-weakest", "خلفية خطأ · bg-red-weakest"],
    ],
  },
];

const BADGES: BadgeVariant[] = [
  "primary",
  "secondary",
  "success",
  "warning",
  "error",
  "info",
  "neutral",
  "pink",
];

const ORDERS = [
  {
    id: "#100046",
    product: "ببجي موبايل · 660 UC",
    total: "325 ج.م",
    status: "مكتمل",
    variant: "success" as const,
  },
  {
    id: "#100045",
    product: "فري فاير · 520 جوهرة",
    total: "210 ج.م",
    status: "جارٍ التنفيذ",
    variant: "info" as const,
  },
  {
    id: "#100044",
    product: "جوجل بلاي · 500",
    total: "540 ج.م",
    status: "فشل",
    variant: "error" as const,
  },
  {
    id: "#100043",
    product: "بلايستيشن · 20$",
    total: "1,050 ج.م",
    status: "بانتظار الدفع",
    variant: "warning" as const,
  },
];

/* ---------- small layout helpers ---------- */

function Section({
  id,
  title,
  note,
  children,
}: {
  id: string;
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-strong">{title}</h2>
        {note ? <p className="text-sm text-weaker">{note}</p> : null}
      </div>
      {children}
    </section>
  );
}

function Demo({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="rounded-lg bg-surface-raised p-5 shadow-xs">
      <p className="mb-4 inline-flex rounded-full bg-surface-neutral px-2.5 py-0.5 text-xs font-medium text-weaker">
        {label}
      </p>
      <div className={className ?? "flex flex-wrap items-center gap-3"}>
        {children}
      </div>
    </div>
  );
}

function Swatch({ variable, label }: { variable: string; label: string }) {
  const [value, setValue] = useState("");
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    // Read after the theme class has been applied
    const id = requestAnimationFrame(() =>
      setValue(
        getComputedStyle(document.documentElement)
          .getPropertyValue(variable)
          .trim(),
      ),
    );
    return () => cancelAnimationFrame(id);
  }, [variable, resolvedTheme]);
  return (
    <div className="flex items-center gap-3">
      <span
        className="size-10 shrink-0 rounded-md border border-border-default"
        style={{ background: `var(${variable})` }}
      />
      <div className="min-w-0">
        <p className="truncate text-sm text-strong">{label}</p>
        <p className="font-mono text-xs text-weaker" dir="ltr">
          {value || "…"}
        </p>
      </div>
    </div>
  );
}

const NAV = [
  ["store", "المتجر"],
  ["colors", "الألوان"],
  ["type", "الخطوط"],
  ["shape", "الأشكال والظلال"],
  ["buttons", "الأزرار"],
  ["fields", "الحقول"],
  ["choice", "الاختيارات"],
  ["badges", "الشارات"],
  ["data", "البطاقات والجداول"],
  ["nav", "التبويبات والقوائم"],
  ["overlays", "النوافذ والتنبيهات"],
  ["states", "حالات الصفحة"],
] as const;

/* ---------- page ---------- */

export default function UiKit({ locale }: { locale: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const [otp, setOtp] = useState("482");

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-surface-base">
        <header className="sticky top-0 z-40 border-b border-border-default bg-surface-raised/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
            <div className="flex items-center gap-3">
              <BrandLogo variant="wordmark" className="w-32" />
              <Badge variant="neutral" tone="subtle">
                UI Kit
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="md" asChild>
                <Link href={`/${locale === "ar" ? "en" : "ar"}/ui-kit`}>
                  {locale === "ar" ? "English" : "العربية"}
                </Link>
              </Button>
              <Button
                variant="outline"
                size="icon-md"
                aria-label="Toggle theme"
                onClick={() => setTheme(dark ? "light" : "dark")}
              >
                {/* Both icons render; CSS picks one, so server and client markup match */}
                <Sun className="hidden size-4 dark:block" />
                <Moon className="size-4 dark:hidden" />
              </Button>
            </div>
          </div>
          <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5 pb-3 scrollbar-thin">
            {NAV.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="shrink-0 rounded-full px-3 py-1.5 text-sm text-weaker transition-colors hover:bg-surface-neutral hover:text-strong"
              >
                {label}
              </a>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-6xl space-y-16 px-5 py-10">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-strong">
              مكونات واجهة GameArc
            </h1>
            <p className="max-w-2xl text-base leading-7 text-weak">
              كل لون وخط ومكوّن مستخدم في الموقع، معروض من نفس الكود الفعلي. بدّل
              بين الوضع الفاتح والداكن والعربية والإنجليزية من الأعلى لمراجعة كل
              حالة.
            </p>
          </div>

          {/* Store */}
          <Section
            id="store"
            title="المتجر"
            note="مكونات صفحات العميل، مبنية على دراسة كوداشوب وSEAGM وميداس باي وإنيبا (docs/design-study.md)."
          >
            <StoreShowcase />
          </Section>

          {/* Colours */}
          <Section
            id="colors"
            title="الألوان"
            note="ألوان الهوية ثابتة. ألوان الأدوار تتغير بين الوضع الفاتح والداكن."
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {BRAND.map((c) => (
                <div
                  key={c.hex}
                  className="overflow-hidden rounded-lg bg-surface-raised shadow-xs"
                >
                  <div className="h-20" style={{ background: c.hex }} />
                  <div className="space-y-0.5 p-3">
                    <p className="text-sm font-semibold text-strong">
                      {c.name}
                    </p>
                    <p className="font-mono text-xs text-weaker" dir="ltr">
                      {c.hex}
                    </p>
                    <p className="text-xs text-weaker">{c.use}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {ROLES.map((g) => (
                <Demo key={g.group} label={g.group} className="grid gap-3">
                  {g.items.map(([v, l]) => (
                    <Swatch key={v} variable={v} label={l} />
                  ))}
                </Demo>
              ))}
            </div>
          </Section>

          {/* Type */}
          <Section
            id="type"
            title="الخطوط"
            note="العناوين: Changa (خط مجاني بطابع الهوية). كل النصوص الأخرى: Cairo لأنه أريح للعين في الفقرات والجداول."
          >
            <Demo label="Headings · font-heading" className="space-y-3">
              <h1 className="text-4xl font-bold text-strong">
                اشحن لعبتك في ثوانٍ
              </h1>
              <h2 className="text-2xl font-bold text-strong">
                الأكثر مبيعاً هذا الأسبوع
              </h2>
              <h3 className="text-lg font-bold text-strong">بيانات الطلب</h3>
              <h2 className="text-2xl font-bold text-strong" dir="ltr">
                Top up your game in seconds
              </h2>
            </Demo>
            <Demo label="Body · Cairo" className="space-y-3">
              <p className="text-lg text-strong">
                نص كبير 18 — للعروض والمقدمات.
              </p>
              <p className="text-base leading-7 text-weak">
                نص أساسي 16 — بعد الدفع يتم تنفيذ الطلب تلقائيًا، ويمكنك متابعته
                من صفحة طلباتي. Order #100046 is on its way.
              </p>
              <p className="text-sm text-weak">
                نص صغير 14 — الجداول والحقول والقوائم.
              </p>
              <p className="text-xs text-weaker">
                تلميح 12 — نص مساعد تحت الحقول.
              </p>
              <div className="flex flex-wrap gap-6 pt-2 text-strong">
                <span className="font-normal">عادي 400</span>
                <span className="font-medium">متوسط 500</span>
                <span className="font-semibold">نصف عريض 600</span>
                <span className="font-bold">عريض 700</span>
              </div>
              <p className="font-mono text-sm text-strong" dir="ltr">
                GIFT-8K2P-QX7M-41ZD · 5123456789
              </p>
            </Demo>
          </Section>

          {/* Shape */}
          <Section id="shape" title="الأشكال والظلال">
            <div className="grid gap-4 md:grid-cols-2">
              <Demo label="Radius">
                {[
                  ["xs 4", "rounded-xs"],
                  ["sm 8", "rounded-sm"],
                  ["md 12", "rounded-md"],
                  ["lg 16", "rounded-lg"],
                  ["xl 24", "rounded-xl"],
                  ["full", "rounded-full"],
                ].map(([l, c]) => (
                  <div key={l} className="flex flex-col items-center gap-2">
                    <div
                      className={`size-14 border-2 border-primary-500 bg-brand-primary-weakest ${c}`}
                    />
                    <span className="font-mono text-xs text-weaker">{l}</span>
                  </div>
                ))}
              </Demo>
              <Demo label="Shadow">
                {["shadow-xs", "shadow-sm", "shadow-md", "shadow-lg"].map(
                  (s) => (
                    <div key={s} className="flex flex-col items-center gap-2">
                      <div
                        className={`size-16 rounded-lg bg-surface-raised ${s}`}
                      />
                      <span className="font-mono text-xs text-weaker">{s}</span>
                    </div>
                  ),
                )}
              </Demo>
            </div>
          </Section>

          {/* Buttons */}
          <Section
            id="buttons"
            title="الأزرار"
            note="الليموني للإجراء الرئيسي الواحد في الصفحة فقط."
          >
            <Demo label="Variants">
              <Button>
                <Plus className="size-4" />
                إضافة منتج
              </Button>
              <Button variant="secondary">حفظ التغييرات</Button>
              <Button variant="outline">إلغاء</Button>
              <Button variant="ghost">المزيد</Button>
              <Button variant="brand-soft">معاينة</Button>
              <Button variant="danger">حذف</Button>
              <Button variant="danger-soft">
                <Trash2 className="size-4" />
                إزالة
              </Button>
              <Button variant="link">عرض الكل</Button>
            </Demo>
            <Demo label="Sizes · default 48 · lg 40 · md 32 · sm 28">
              <Button>ادفع الآن</Button>
              <Button size="lg">ادفع الآن</Button>
              <Button size="md">ادفع الآن</Button>
              <Button size="sm">ادفع الآن</Button>
              <Button variant="outline" size="icon-lg" aria-label="تعديل">
                <Pencil className="size-4" />
              </Button>
              <Button variant="outline" size="icon-md" aria-label="نسخ">
                <Copy className="size-4" />
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="المزيد">
                <MoreHorizontal className="size-4" />
              </Button>
            </Demo>
            <Demo label="Disabled">
              <Button disabled>ادفع الآن</Button>
              <Button variant="secondary" disabled>
                حفظ
              </Button>
              <Button variant="outline" disabled>
                إلغاء
              </Button>
            </Demo>
          </Section>

          {/* Fields */}
          <Section
            id="fields"
            title="الحقول"
            note="خلفية هادئة وحد خفيف، وحلقة زرقاء واضحة عند الكتابة. اضغط داخل أي حقل لرؤية حالة التركيز."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Demo label="Input · store (pill)" className="grid gap-4">
                <Input
                  placeholder="ابحث عن لعبة أو بطاقة"
                  startIcon={<Search />}
                />
                <Input
                  placeholder="name@mail.com"
                  type="email"
                  dir="ltr"
                  startIcon={<Mail />}
                />
                <Input aria-invalid defaultValue="123" dir="ltr" />
                <p className="-mt-2 text-xs text-error">رقم اللاعب غير صحيح</p>
                <Input disabled placeholder="غير قابل للتعديل" />
              </Demo>
              <Demo label="Input · dashboard" className="grid gap-4">
                <div className="grid gap-2">
                  <Label>اسم المتجر</Label>
                  <Input
                    inputSize="dashboard"
                    radius="sm"
                    defaultValue="GameArc"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>هامش الربح</Label>
                  <div className="relative" dir="ltr">
                    <Input
                      inputSize="dashboard"
                      radius="sm"
                      defaultValue="15"
                      className="pe-10"
                    />
                    <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-sm text-weaker">
                      %
                    </span>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>القسم</Label>
                  <Select defaultValue="games">
                    <SelectTrigger size="dashboard">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="games">ألعاب</SelectItem>
                      <SelectItem value="cards">بطاقات</SelectItem>
                      <SelectItem value="apps">تطبيقات</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </Demo>
              <Demo
                label="Select · filters"
                className="grid gap-4 sm:grid-cols-2"
              >
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="كل الفئات" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="a">ألعاب</SelectItem>
                    <SelectItem value="b">بطاقات</SelectItem>
                  </SelectContent>
                </Select>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="كل الحالات" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="a">نشط</SelectItem>
                    <SelectItem value="b">مخفي</SelectItem>
                  </SelectContent>
                </Select>
              </Demo>
              <Demo label="Textarea · OTP" className="grid gap-4">
                <Textarea
                  textareaSize="dashboard"
                  placeholder="اكتب ملاحظة للطلب"
                />
                <div dir="ltr" className="flex justify-center">
                  <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                    <InputOTPGroup>
                      {Array.from({ length: 6 }, (_, i) => (
                        <InputOTPSlot key={i} index={i} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </div>
              </Demo>
            </div>
          </Section>

          {/* Choice */}
          <Section id="choice" title="الاختيارات">
            <div className="grid gap-4 md:grid-cols-3">
              <Demo label="Checkbox" className="grid gap-3">
                <Label className="gap-3">
                  <Checkbox defaultChecked /> تذكرني
                </Label>
                <Label className="gap-3">
                  <Checkbox /> أوافق على الشروط
                </Label>
                <Label className="gap-3">
                  <Checkbox disabled /> غير متاح
                </Label>
              </Demo>
              <Demo label="Radio" className="grid gap-3">
                <RadioGroup defaultValue="email" className="grid gap-3">
                  <Label className="gap-3">
                    <RadioGroupItem value="email" /> على البريد الإلكتروني
                  </Label>
                  <Label className="gap-3">
                    <RadioGroupItem value="page" /> في صفحة الطلب فقط
                  </Label>
                </RadioGroup>
              </Demo>
              <Demo label="Switch" className="grid gap-3">
                <Label className="justify-between">
                  استقبال الطلبات <Switch defaultChecked />
                </Label>
                <Label className="justify-between">
                  الوضع الداكن <Switch />
                </Label>
                <Label className="justify-between">
                  غير متاح <Switch disabled />
                </Label>
              </Demo>
            </div>
          </Section>

          {/* Badges */}
          <Section id="badges" title="الشارات">
            <Demo label="subtle">
              {BADGES.map((v) => (
                <Badge key={v} variant={v} tone="subtle">
                  {v}
                </Badge>
              ))}
            </Demo>
            <Demo label="solid">
              {BADGES.map((v) => (
                <Badge key={v} variant={v} tone="solid">
                  {v}
                </Badge>
              ))}
            </Demo>
          </Section>

          {/* Data */}
          <Section id="data" title="البطاقات والجداول">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>بيانات الحساب</CardTitle>
                  <CardDescription>
                    تظهر في الإيصال وصفحة الطلب.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-weak">
                  <p>أحمد علي</p>
                  <p dir="ltr" className="text-end">
                    ahmed@mail.com
                  </p>
                </CardContent>
              </Card>
              <SectionCard title="الطلبات">
                <p className="text-sm text-weak">
                  بطاقة قسم من لوحة التحكم، بعنوان على خلفية هادئة.
                </p>
              </SectionCard>
            </div>
            <TableBuilder
              tableHeadNames={[
                { headName: "Orders.number" },
                { headName: "Orders.product", className: "text-start" },
                { headName: "Orders.total" },
                { headName: "Orders.status_label" },
              ]}
              tableData={ORDERS}
              renderRow={(o) => (
                <TableRow key={o.id}>
                  <TableCell className="font-medium" dir="ltr">
                    {o.id}
                  </TableCell>
                  <TableCell className="text-start">{o.product}</TableCell>
                  <TableCell>{o.total}</TableCell>
                  <TableCell>
                    <Badge variant={o.variant} tone="subtle">
                      {o.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              )}
            />
            <TableBuilder
              tableHeadNames={[
                { headName: "Orders.number" },
                { headName: "Orders.product" },
                { headName: "Orders.total" },
              ]}
              tableData={[]}
              renderRow={() => null}
            />
          </Section>

          {/* Navigation */}
          <Section id="nav" title="التبويبات والقوائم">
            <div className="grid gap-4 md:grid-cols-2">
              <Demo label="تبويبات · حبة ليمونية (الافتراضي)" className="block">
                <Tabs defaultValue="a">
                  <TabsList>
                    <TabsTrigger value="a">شحن مباشر</TabsTrigger>
                    <TabsTrigger value="b">بطاقات</TabsTrigger>
                    <TabsTrigger value="c">عروض</TabsTrigger>
                  </TabsList>
                  <TabsContent value="a" className="pt-3 text-sm text-weak">
                    محتوى التبويب الأول.
                  </TabsContent>
                  <TabsContent value="b" className="pt-3 text-sm text-weak">
                    محتوى التبويب الثاني.
                  </TabsContent>
                  <TabsContent value="c" className="pt-3 text-sm text-weak">
                    محتوى التبويب الثالث.
                  </TabsContent>
                </Tabs>
              </Demo>
              <Demo label="تبويبات · خط داخل البطاقات" className="block">
                <Tabs defaultValue="ar" variant="line">
                  <TabsList>
                    <TabsTrigger value="ar">العربية</TabsTrigger>
                    <TabsTrigger value="en">English</TabsTrigger>
                    <TabsTrigger value="seo">SEO</TabsTrigger>
                  </TabsList>
                  <TabsContent value="ar" className="pt-4 text-sm text-weak">
                    محتوى الصفحة بالعربية.
                  </TabsContent>
                  <TabsContent value="en" className="pt-4 text-sm text-weak">
                    Page content in English.
                  </TabsContent>
                  <TabsContent value="seo" className="pt-4 text-sm text-weak">
                    عنوان ووصف محركات البحث.
                  </TabsContent>
                </Tabs>
              </Demo>
              <Demo label="Dropdown · Tooltip · Popover">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="md">
                      إجراءات
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel>الطلب #100046</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <Pencil /> تعديل
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Copy /> نسخ الرقم
                    </DropdownMenuItem>
                    <DropdownMenuItem variant="destructive">
                      <Trash2 /> حذف
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="icon-md" aria-label="نسخ">
                      <Copy className="size-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>نسخ الكود</TooltipContent>
                </Tooltip>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="md">
                      رسوم الدفع
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="text-sm text-weak">
                    تُضاف 2% عند الدفع بالبطاقة.
                  </PopoverContent>
                </Popover>
              </Demo>
              <Demo label="Accordion" className="block md:col-span-2">
                <Accordion type="single" collapsible defaultValue="a">
                  <AccordionItem value="a">
                    <AccordionTrigger>متى يصل الشحن؟</AccordionTrigger>
                    <AccordionContent>
                      خلال دقائق من تأكيد الدفع. إذا تأخر أكثر من 30 دقيقة تواصل
                      معنا برقم الطلب.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="b">
                    <AccordionTrigger>
                      ماذا لو أدخلت معرفًا خاطئًا؟
                    </AccordionTrigger>
                    <AccordionContent>
                      تواصل معنا فورًا قبل التنفيذ.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="c">
                    <AccordionTrigger>هل يمكن استرداد المبلغ؟</AccordionTrigger>
                    <AccordionContent>
                      نعم إذا لم يُنفَّذ الطلب. يعود المبلغ لنفس وسيلة الدفع خلال 3
                      إلى 5 أيام عمل.
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </Demo>
            </div>
          </Section>

          {/* Overlays */}
          <Section
            id="overlays"
            title="النوافذ والتنبيهات"
            note="اضغط على كل زر لفتح المكون."
          >
            <Demo label="Dialog · Alert dialog · Sheet">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">نافذة</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader icon={<Package />}>
                    <DialogTitle>تعديل الباقة</DialogTitle>
                    <DialogDescription>
                      يظهر السعر الجديد للعملاء فور الحفظ.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <Label>اسم الباقة</Label>
                      <Input
                        inputSize="dashboard"
                        radius="sm"
                        defaultValue="660 UC"
                        dir="ltr"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>السعر</Label>
                      <Input
                        inputSize="dashboard"
                        radius="sm"
                        defaultValue="325"
                        dir="ltr"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline" size="lg">
                        إلغاء
                      </Button>
                    </DialogClose>
                    <Button size="lg">حفظ التغييرات</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline">حذف المنتج</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogMedia tone="danger">
                      <Trash2 />
                    </AlertDialogMedia>
                    <AlertDialogTitle>حذف هذا المنتج؟</AlertDialogTitle>
                    <AlertDialogDescription>
                      سيختفي «ببجي موبايل» من المتجر فورًا. الطلبات السابقة تبقى
                      كما هي.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel size="lg">إلغاء</AlertDialogCancel>
                    <AlertDialogAction variant="danger" size="lg">
                      حذف
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline">لوحة جانبية</Button>
                </SheetTrigger>
                <SheetContent side={locale === "ar" ? "right" : "left"}>
                  <SheetHeader>
                    <SheetTitle>الفلاتر</SheetTitle>
                    <SheetDescription>اختر ما تريد عرضه.</SheetDescription>
                  </SheetHeader>
                  <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-strong">النوع</p>
                      {["شحن مباشر", "بطاقات هدايا", "اشتراكات"].map((t, i) => (
                        <Label
                          key={t}
                          className="flex items-center gap-3 font-normal"
                        >
                          <Checkbox defaultChecked={i === 0} />
                          {t}
                        </Label>
                      ))}
                    </div>
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-strong">
                        الحالة
                      </p>
                      <RadioGroup defaultValue="all" className="gap-3">
                        {[
                          ["all", "الكل"],
                          ["on", "متاح"],
                          ["off", "غير متاح"],
                        ].map(([v, t]) => (
                          <Label
                            key={v}
                            className="flex items-center gap-3 font-normal"
                          >
                            <RadioGroupItem value={v} />
                            {t}
                          </Label>
                        ))}
                      </RadioGroup>
                    </div>
                  </div>
                  <SheetFooter>
                    <SheetClose asChild>
                      <Button variant="outline" size="lg">
                        مسح
                      </Button>
                    </SheetClose>
                    <Button size="lg">عرض 24 نتيجة</Button>
                  </SheetFooter>
                </SheetContent>
              </Sheet>
            </Demo>
            <Demo label="Toast · تنبيه منبثق" className="block space-y-5">
              <div className="grid items-start justify-items-center gap-3 lg:grid-cols-2">
                <Toast
                  type="success"
                  title="تم شحن طلبك"
                  description="وصلت 660 UC إلى حساب Zamel_GA."
                  duration={0}
                />
                <Toast
                  type="error"
                  title="تعذّر الدفع"
                  description="لم يُخصم أي مبلغ. جرّب وسيلة دفع أخرى."
                  action={{ label: "إعادة المحاولة", onClick: () => {} }}
                  duration={0}
                />
                <Toast
                  type="warning"
                  title="رصيد المزوّد منخفض"
                  description="اشحن الرصيد قبل نفاد الطلبات."
                  duration={0}
                />
                <Toast
                  type="info"
                  title="الطلب قيد التنفيذ"
                  description="سنبلغك فور وصول الشحن."
                  duration={0}
                />
              </div>
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  size="md"
                  onClick={() =>
                    toast.success("تم شحن طلبك", {
                      description: "وصلت 660 UC إلى حساب Zamel_GA.",
                    })
                  }
                >
                  جرّب تنبيهًا حقيقيًا
                </Button>
              </div>
            </Demo>
            <Demo label="Alert · تنبيه داخل الصفحة" className="grid gap-3">
              <Alert title="الدفع قيد المراجعة">
                سنؤكد طلبك خلال دقائق. لا تحتاج لفعل شيء.
              </Alert>
              <Alert variant="success" title="تم الشحن بنجاح">
                وصلت 660 UC إلى حساب Zamel_GA.
              </Alert>
              <Alert
                variant="warning"
                title="رصيد المزوّد منخفض"
                action={
                  <Button size="md" variant="outline">
                    شحن الرصيد
                  </Button>
                }
              >
                الرصيد الحالي 120$ ويكفي لطلبات اليوم تقريبًا.
              </Alert>
              <Alert variant="error" title="انتهت صلاحية الكود">
                اطلب كودًا جديدًا من صفحة الطلب.
              </Alert>
            </Demo>
          </Section>

          {/* Page states */}
          <Section id="states" title="حالات الصفحة">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg bg-surface-raised shadow-xs">
                <EmptyState
                  icon={Inbox}
                  title="لا توجد طلبات بعد"
                  description="أول شحنة لك ستظهر هنا."
                  action={<Button size="lg">تصفح الألعاب</Button>}
                />
              </div>
              <Demo label="Skeleton" className="grid gap-3">
                <Skeleton className="h-32 w-full rounded-lg" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </Demo>
            </div>
          </Section>
        </main>
      </div>
    </TooltipProvider>
  );
}
