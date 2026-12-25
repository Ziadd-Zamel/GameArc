# Publishing the catalogue: Development → Production

Development is the only place products, prices, supplier links, texts, SEO fields, pictures, the home page and the store pages are edited. `ops/catalogue/catalogue.sh` makes Production's catalogue equal to it. There is no other direction, and nothing is published from a computer.

## What it moves

| Moved (made equal to Development)                                                                      | Never written                                                                     |
| ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Regions, categories, products and their old addresses, on/off switches, sort order                     | Customers, staff, sessions, orders, payments, order attempts                      |
| Product regions, package groups, packages, prices, supplier links                                      | Supplier accounts, keys, on/off and settings                                      |
| Checkout fields, tags, steps, questions, SEO fields, both languages                                    | Supplier items Production already has (its stock and costs are fresher)           |
| Home sections, slides and questions, store pages, announcement, home and store search texts            | Store switches: ordering, test mode, automatic delivery, support and social links |
| Pictures those rows use: `dev/<key>` is copied to `<key>` (never overwritten or deleted)               | Environment variables, encryption keys, logs                                      |
| Supplier items a link needs and Production lacks are added (they keep updating with the supplier sync) | Test orders and customers from Development                                        |

Anything Development no longer has is **removed** from Production. To stop selling a product, switch it off instead of deleting it. When a product with past orders or visits is removed, the order keeps its own name and price and only its link is cleared, as when it is deleted in the dashboard; a rollback restores the link.

## Before you start

- The same code (same database migrations) must be live on both. Merge and deploy first.
- Finish editing on Development. Do it in a quiet hour: dashboard edits on Production wait a few seconds.
- You need the VPS and its `sudo` password. No key or password is typed anywhere else.

## Steps **[VPS]**

Get the scripts of the deployed version (any folder works):

```sh
git clone --depth 1 https://github.com/Ziadd-Zamel/GameArc.git ~/gamearc-ops
```

1. **Prepare.** Changes nothing live. It backs up both databases, compares them, checks every picture exists, then rehearses on a throwaway copy of Production with no network: apply, apply again (must change nothing), roll back (must be exact).

   ```sh
   ~/gamearc-ops/ops/catalogue/catalogue.sh prepare
   ```

2. **Read the list.** `manifest.txt` in the folder it prints: totals per table, then every product and package removed, switched, re-priced or added. Stop if anything there is a surprise.

3. **Publish.** Asks for `YES`. Takes a fresh backup, copies the pictures, then changes the catalogue in one transaction and checks the result.

   ```sh
   ~/gamearc-ops/ops/catalogue/catalogue.sh apply <folder>
   ```

4. **Look at the store.** Pages refresh within a minute. Open the home page, one top-up and one gift card.

## Undo

```sh
~/gamearc-ops/ops/catalogue/catalogue.sh rollback <folder>
```

It puts back exactly the rows from before. It refuses if the catalogue was edited after the publish, so those edits are never lost silently. Two harmless things stay: added supplier items and copied pictures. `production-before-apply.dump` is the full backup, for a disaster only (`COOLIFY_DEPLOYMENT.md` 8.5).

## When it stops

It stops before writing, or the whole transaction is undone. Nothing is ever half published.

| Message                                               | What to do                                                              |
| ----------------------------------------------------- | ----------------------------------------------------------------------- |
| `the databases have different migrations`             | Deploy the same code to Production first                                |
| `The catalogue was edited since it was prepared`      | Run `prepare` again and read the new list                               |
| `An order is being delivered`, `A customer is paying` | Try again in a few minutes                                              |
| `A supplier sync is running`                          | Try again when it ends                                                  |
| `A text or picture points at Development`             | Fix that text on Development, prepare again                             |
| `different on Production` / `not found` (pictures)    | Upload the picture again on Development (a new upload gets a new name)  |
| `A package link has no supplier item here`            | The supplier or item it names is missing: check the link on Development |

The folders hold full database backups, with customers' details. They are readable by your user only. Keep the last one and delete older ones; never copy them to a computer or the repository.

## Changing these scripts

`ops/catalogue/test.sh <development.dump> <production.dump>` runs the whole thing on two throwaway stacks in Docker, with a fake picture bucket: prepare, refusals, publish, rollback, and orders unchanged. Run it after any change, and after a migration that adds a catalogue table (add the table to `view.sql` and to both lists in `merge.sql`).
