<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Environment

Runs locally against the Development API (`.env.example`, `docs/DEVELOPMENT.md` at the repository root). What you save there changes Development for everyone. Never use the Production API: `lib/connection/config.ts` refuses it.

## GameArc dashboard conventions (copied from Acwady; follow them exactly)

Before building anything, look at how Acwady (`D:\work\acwafront`, `src/app/[locale]/(admin)/secureacwadash/bundles` is a good reference) does the same thing, and do it the same way.

### Folders

```
src/types/<x>.d.ts                 global types (`declare type`), no imports needed
src/lib/schemas/<x>.schema.ts      use<X>Schema() hooks with translated messages + <X>Fields types
src/lib/api/<x>.api.ts             reads, server-only, on top of `api.get`
src/lib/services/<x>.service.ts    writes, "use server", each one wrapped in `adminAction`
src/lib/connection/                api-client (api.get/post/put/patch/delete), admin-action
src/lib/utils/catch-error.ts       catchError for reads in page components
src/hooks/use-<x>.ts               hooks shared across modules (use-auth)
src/components/ui | shared | layout
```

### A module (route) looks like this

```
customers/
  page.tsx                  thin server component: parses searchParams/params, renders <CustomersPage ... />
  _components/
    customers-page.tsx      server component: const [data, error] = await catchError(() => getCustomers(...));
                            if (error) return <TableErrorState error={error} />; else render the table
    customers-table.tsx     client table
    customer-form.tsx       client form
    delete-customer.tsx     client action component
  _hooks/use-customer.ts    this module's mutation hooks (useCreateCustomer, useDeleteCustomer, ...)
  _lib/                     this module's helpers (e.g. build-customer-payload.ts)
  add-edit-customer/[[...slugs]]/page.tsx + _components/
```

### Rules

- **The component that does the action calls the hook itself.** A form calls `useCreateX()` inside it. A delete
  button calls `useDeleteX()` inside it. Never call a hook in a parent and pass `mutate`/`isPending` down as props.
  Only generic shared components (DeleteConfirmAlert, ConfirmActionAlert) take `isPending`/`onConfirm` props.
- Hooks use `useMutation` and return `{ isPending, createX: mutate }`. mutationFn:
  `unwrap(await createXService(values))`. onSuccess: `toast.success(...)` + `router.push`/`router.refresh`.
  onError: `(error: Error) => { toast.error(error.message); }`, which shows the backend's own message.
- Toasts: shadcn Sonner (`import { toast } from "sonner"`). Every error goes to a toast, never an inline error box.
  Field validation messages stay under the inputs (`FormMessage`).
- Every API call is logged by `lib/connection/api-client` (request, status, time, body). Don't add your own fetch logs.
- Forms use shadcn `Form` / `FormField` / `FormItem` / `FormLabel` / `FormControl` / `FormMessage`. The schema comes
  from `use<X>Schema()`. Code is grouped by comments: `// Translation`, `// <X> hook`, `// Schema and form`, `// Submit`.
- page.tsx stays thin (metadata, params, then one `_components/<x>-page.tsx`).
- Never `fetch` the API directly: use `api` from `lib/connection/api-client`.
- Never call `getServerSession` in server components or services. It can rotate the refresh token without saving
  the cookie. Use `getSessionToken()` / `getAdminSession()` from `lib/auth/session`.
- Auth services (`lib/services/auth.service.ts`) are server-only, not "use server": their results carry the tokens.
