"use client"

import * as React from "react"
import { ChevronLeftIcon, LogOutIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { cn } from "cn"

import { PasswordInput } from "@/components/features/auth/password-input"
import { PhoneInput } from "@/components/features/auth/phone-input"
import CatalogueState from "@/components/features/catalogue/catalogue-state"
import { Amount } from "@/components/features/catalogue/price"
import { OrderStatusBadge } from "@/components/features/order/order-status-badge"
import { Alert } from "@/components/ui/alert"
import { Button, buttonVariants } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useChangePassword, useErrorMessage, useLogout, useLogoutAll, useMyOrders, useSession, useUpdateMe } from "@/hooks"
import { Link, useRouter } from "@/i18n/navigation"
import { toMoney } from "@/lib/utils/localize"

import { checkName, checkPassword, checkPasswordFilled, checkPhone, type CheckKey } from "../../(auth)/_components/checks"

/*
 * /account: the signed-in customer's own page, in three tabs.
 *  - My orders (GET /orders/me, 10 to a page): number, product and package, date, status, total; each opens /orders/:id.
 *  - My details: name and Egyptian mobile (PATCH /users/me); the email is shown, not editable.
 *  - Security: change password (every session ends, then log in again), sign out, sign out of all devices.
 * Signed out (an ended session): a link to log in and come back.
 */
const card = "rounded-[20px] bg-surface p-[clamp(16px,2.4vw,22px)] shadow-sm"
const LIMIT = 10

const dateText = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { dateStyle: "medium" }).format(new Date(iso))

/** The API keeps +20…; the field shows the local 01… form */
const localPhone = (p: string | null) => (p ? p.replace(/^\+?20(?=1\d{9}$)/, "0") : "")

export default function AccountView() {
  // Translation
  const t = useTranslations("Store.account")
  const session = useSession()
  const user = session.data

  if (session.isPending)
    return (
      <Frame title={t("title")}>
        <Skeleton className="h-24 rounded-[20px]" />
        <Skeleton className="h-72 rounded-[20px]" />
      </Frame>
    )

  if (!user)
    return (
      <Frame title={t("title")}>
        <LoginNeeded />
      </Frame>
    )

  return (
    <Frame title={t("title")}>
      <section className={cn(card, "flex items-center gap-3.5")}>
        <span aria-hidden className="grid size-14 flex-none place-items-center rounded-full bg-navy font-heading text-[22px] font-extrabold text-lime">
          {(user.name || user.email).trim().charAt(0).toUpperCase()}
        </span>
        <div className="flex min-w-0 flex-col">
          <strong dir="auto" className="truncate text-[17px] text-fg-strong">
            {user.name || user.email}
          </strong>
          <bdi dir="ltr" className="truncate text-[14px] text-fg-muted">
            {user.email}
          </bdi>
        </div>
      </section>

      <Tabs defaultValue="orders">
        <TabsList aria-label={t("sections")}>
          <TabsTrigger value="orders">{t("tabs.orders")}</TabsTrigger>
          <TabsTrigger value="profile">{t("tabs.profile")}</TabsTrigger>
          <TabsTrigger value="security">{t("tabs.security")}</TabsTrigger>
        </TabsList>
        <TabsContent value="orders" className="pt-4">
          <Orders />
        </TabsContent>
        <TabsContent value="profile" className="pt-4">
          <Profile user={user} />
        </TabsContent>
        <TabsContent value="security" className="pt-4">
          <Security />
        </TabsContent>
      </Tabs>
    </Frame>
  )
}

function Frame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      <div className="container-page mx-auto flex w-full max-w-[860px] flex-col gap-4 py-6 lg:py-10">
        <h1 className="font-heading text-[24px] font-extrabold text-fg-strong lg:text-[32px]">{title}</h1>
        {children}
      </div>
    </div>
  )
}

function LoginNeeded() {
  const ta = useTranslations("Store.order")
  return (
    <CatalogueState
      illustration="search"
      title={ta("login")}
      description=""
      action={
        <Link href={`/login?next=${encodeURIComponent("/account")}`} className={buttonVariants()}>
          {ta("login")}
        </Link>
      }
    />
  )
}

/* ------------------------------------------------ My orders ------------------------------------------------ */

function Orders() {
  const t = useTranslations("Store.account.orders")
  const locale = useLocale()
  const [page, setPage] = React.useState(1)
  const orders = useMyOrders({ page, limit: LIMIT })
  const { message } = useErrorMessage(orders.error)

  if (orders.isPending)
    return (
      <div className="flex flex-col gap-2.5">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[88px] rounded-[18px]" />
        ))}
      </div>
    )

  if (!orders.data)
    return (
      <CatalogueState
        illustration="connection"
        title={t("errorTitle")}
        description={message ?? ""}
        action={
          <Button variant="outline" onClick={() => orders.refetch()}>
            {t("retry")}
          </Button>
        }
      />
    )

  const { data, meta } = orders.data
  if (!data.length)
    return (
      <CatalogueState
        illustration="products"
        title={t("empty")}
        description={t("emptyText")}
        action={
          <Link href="/shop" className={buttonVariants()}>
            {t("browse")}
          </Link>
        }
      />
    )

  return (
    <div className="flex flex-col gap-3">
      <ul aria-label={t("list")} className="flex flex-col gap-2.5">
        {data.map((o) => (
          <li key={o.id}>
            <Link
              href={`/orders/${o.id}`}
              className="flex items-center gap-3 rounded-[18px] bg-surface p-3.5 shadow-sm outline-none transition-shadow hover:shadow-md focus-visible:shadow-[0_0_0_3px_var(--focus-ring)]"
            >
              {o.productImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- small thumbnail from the image host, shown whole
                <img src={o.productImageUrl} alt="" width={48} height={48} className="size-12 flex-none rounded-[12px] object-contain" />
              ) : (
                <span aria-hidden className="size-12 flex-none rounded-[12px] bg-hover" />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <strong dir="auto" className="truncate text-[15px] text-fg-strong">
                    {o.productName}
                  </strong>
                  <OrderStatusBadge status={o.status} size="sm" />
                </div>
                <span dir="auto" className="truncate text-[13px] text-fg-body">
                  {o.packageName}
                  {o.quantity > 1 ? (
                    <>
                      {" "}
                      <bdi dir="ltr">× {o.quantity}</bdi>
                    </>
                  ) : null}
                </span>
                <span className="text-[12px] text-fg-muted">
                  {t("number", { n: o.number })} · {dateText(o.createdAt, locale)}
                </span>
              </div>
              <div className="flex flex-none items-center gap-1">
                <Amount value={toMoney(o.totalPrice) ?? 0} size="sm" />
                <ChevronLeftIcon aria-hidden className="size-4 text-fg-muted ltr:rotate-180" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {meta.totalPages > 1 ? (
        <nav className="flex items-center justify-between gap-3 text-[14px]">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            {t("previous")}
          </Button>
          <span className="text-fg-muted">{t("page", { n: page, total: meta.totalPages })}</span>
          <Button variant="outline" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>
            {t("next")}
          </Button>
        </nav>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------ My details ------------------------------------------------ */

function Profile({ user }: { user: Customer }) {
  const t = useTranslations("Store.account.profile")
  const ta = useTranslations("Store.auth")
  const update = useUpdateMe()
  const { message, field } = useErrorMessage(update.error)
  const [name, setName] = React.useState(user.name ?? "")
  const [phone, setPhone] = React.useState(localPhone(user.phone))
  const [errors, setErrors] = React.useState<{ name?: CheckKey | null; phone?: CheckKey | null }>({})

  const changed = name.trim() !== (user.name ?? "") || phone !== localPhone(user.phone)
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    const found = { name: checkName(name), phone: phone ? checkPhone(phone) : null }
    setErrors(found)
    if (found.name || found.phone || !changed) return
    update.mutate({
      ...(name.trim() !== (user.name ?? "") ? { name: name.trim() } : {}),
      ...(phone !== localPhone(user.phone) ? { phone } : {}),
    })
  }
  const nameError = errors.name ? ta(`errors.${errors.name}`) : field("name")
  const phoneError = errors.phone ? ta(`errors.${errors.phone}`) : field("phone")

  return (
    <form noValidate onSubmit={save} className={cn(card, "flex flex-col gap-5")}>
      {update.isSuccess && !changed ? <Alert tone="success" title={t("saved")} /> : null}
      {message && !field("name") && !field("phone") ? <Alert tone="error" title={message} /> : null}
      <FieldGroup className="gap-4 rounded-[18px] bg-field-panel p-4 sm:p-5">
        <Field data-invalid={Boolean(nameError) || undefined}>
          <FieldLabel htmlFor="acc-name">{t("name")}</FieldLabel>
          <Input
            id="acc-name"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setErrors((x) => ({ ...x, name: null }))
              update.reset()
            }}
            aria-invalid={Boolean(nameError) || undefined}
          />
          {nameError ? <FieldError>{nameError}</FieldError> : null}
        </Field>
        <Field>
          <FieldLabel htmlFor="acc-email">{t("email")}</FieldLabel>
          <Input id="acc-email" dir="ltr" value={user.email} readOnly disabled />
          <FieldDescription>{t("emailFixed")}</FieldDescription>
        </Field>
        <Field data-invalid={Boolean(phoneError) || undefined}>
          <FieldLabel htmlFor="acc-phone">{t("phone")}</FieldLabel>
          <PhoneInput
            id="acc-phone"
            dialLabel={ta("fields.dial")}
            placeholder="01012345678"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value)
              setErrors((x) => ({ ...x, phone: null }))
              update.reset()
            }}
            aria-invalid={Boolean(phoneError) || undefined}
          />
          {phoneError ? <FieldError>{phoneError}</FieldError> : phone !== localPhone(user.phone) ? <FieldDescription>{t("phoneNote")}</FieldDescription> : null}
        </Field>
      </FieldGroup>
      <Button type="submit" className="self-start" disabled={!changed} loading={update.isPending}>
        {t("save")}
      </Button>
    </form>
  )
}

/* ------------------------------------------------ Security ------------------------------------------------ */

function Security() {
  const t = useTranslations("Store.account.security")
  const ta = useTranslations("Store.auth")
  const router = useRouter()
  const change = useChangePassword()
  const logout = useLogout()
  const logoutAll = useLogoutAll()
  const { message, kind, field } = useErrorMessage(change.error ?? logoutAll.error)
  const [current, setCurrent] = React.useState("")
  const [next, setNext] = React.useState("")
  const [errors, setErrors] = React.useState<{ current?: CheckKey | null; next?: CheckKey | null }>({})

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const found = { current: checkPasswordFilled(current), next: checkPassword(next) }
    setErrors(found)
    if (found.current || found.next) return
    change.mutate({ currentPassword: current, newPassword: next }, { onSuccess: () => router.replace(`/login?next=${encodeURIComponent("/account")}`) })
  }
  // A 400 about the new password names that field; a plain 400 or 401 means the current password is wrong
  const newPasswordError = change.isError ? field("newPassword") : undefined
  const wrong = change.isError && !newPasswordError && (kind === "unauthorized" || kind === "validation")
  const labels = { show: ta("fields.show"), hide: ta("fields.hide") }

  return (
    <div className="flex flex-col gap-4">
      <form noValidate onSubmit={submit} className={cn(card, "flex flex-col gap-5")}>
        <h2 className="font-heading text-[18px] font-bold text-fg-strong">{t("title")}</h2>
        {change.isError && !newPasswordError ? <Alert tone="error" title={wrong ? t("wrong") : message} /> : null}
        <FieldGroup className="gap-4 rounded-[18px] bg-field-panel p-4 sm:p-5">
          <Field data-invalid={Boolean(errors.current) || undefined}>
            <FieldLabel htmlFor="acc-current">{t("current")}</FieldLabel>
            <PasswordInput
              id="acc-current"
              autoComplete="current-password"
              value={current}
              onChange={(e) => {
                setCurrent(e.target.value)
                setErrors((x) => ({ ...x, current: null }))
                change.reset()
              }}
              aria-invalid={Boolean(errors.current) || undefined}
              labels={labels}
            />
            {errors.current ? <FieldError>{ta(`errors.${errors.current}`)}</FieldError> : null}
          </Field>
          <Field data-invalid={Boolean(errors.next) || undefined}>
            <FieldLabel htmlFor="acc-next">{t("next")}</FieldLabel>
            <PasswordInput
              id="acc-next"
              autoComplete="new-password"
              value={next}
              onChange={(e) => {
                setNext(e.target.value)
                setErrors((x) => ({ ...x, next: null }))
                change.reset()
              }}
              aria-invalid={Boolean(errors.next) || undefined}
              labels={labels}
            />
            {errors.next ? (
              <FieldError>{ta(`errors.${errors.next}`)}</FieldError>
            ) : newPasswordError ? (
              <FieldError>{newPasswordError}</FieldError>
            ) : (
              <FieldDescription>{t("note")}</FieldDescription>
            )}
          </Field>
        </FieldGroup>
        <Button type="submit" className="self-start" loading={change.isPending}>
          {t("submit")}
        </Button>
      </form>

      <section aria-labelledby="acc-sessions" className={cn(card, "flex flex-col gap-3")}>
        <h2 id="acc-sessions" className="font-heading text-[18px] font-bold text-fg-strong">
          {t("sessions")}
        </h2>
        {logoutAll.isError ? <Alert tone="error" title={message} /> : null}
        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" onClick={() => logout.mutate(undefined, { onSettled: () => router.replace("/") })} loading={logout.isPending}>
            <LogOutIcon aria-hidden />
            {t("logout")}
          </Button>
          <Button variant="outline" onClick={() => logoutAll.mutate(undefined, { onSuccess: () => router.replace("/") })} loading={logoutAll.isPending}>
            {t("logoutAll")}
          </Button>
        </div>
        <p className="text-[13px] text-fg-muted">{t("logoutAllNote")}</p>
      </section>
    </div>
  )
}
