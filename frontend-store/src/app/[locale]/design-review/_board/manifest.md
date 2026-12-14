# GameArc storefront UI kit: completeness checklist

Review page: `/ar/design-review` and `/en/design-review`. It returns 404 on the public production build, through the `allowIndexing` gate in `page.tsx`.

- **Components:** `src/components/ds/`.
- **Styles:** `src/styles/ds.css` holds the tokens, buttons and inputs. `src/styles/ds-kit.css` holds the other approved components. `src/styles/ds-refine.css` holds the final-refinement families (toasts, dialogs, empty states, tooltips, popovers, accordion) plus the review page's own `kit-*` frames. Both kit stylesheets are loaded by the review page only, for now.
- **Data:** all data on the page is mock data. Nothing sends an order, payment, email or provider request.

Last checked 2026-12-13 on branch `dev`; nothing is committed.

## Final refinement round (2026-12-13)

Only six families changed; everything else is locked as approved.

| Family | Files | What changed | Verified |
| --- | --- | --- | --- |
| Toasts | `ds/toast.tsx`, `kit-toasts.tsx` | Compact surface, tinted icon tile, discreet dismiss, inline action. Six tones (success, error, warning, info, neutral, loading). Structures: compact, title + description, action, undo, persistent, progress, loading → result, long, stacked. Remaining-time hairline. | Real input over CDP, AR and EN. Desktop: bottom corner at the end of the reading direction (left in AR), newest at the edge, grows upward, max 3. Phones: top, full width, newest on top. Hover/focus pauses; Escape dismisses. Errors announce assertively. Loading → success/failure via `update`. Narrow toasts move the action under the text (container query). The critical-error demo pairs the toast with an inline alert. |
| Dialogs | `ds/dialog.tsx` (Drawer, BottomSheet, Collapsible unchanged), `kit-dialogs.tsx` | One `Dialog` with layouts standard, start icon, centered icon, structured header/body/footer. Sizes sm 380, md 480, lg 640, xl 860. Tones, media band, scrolling body, mobile full screen, busy state, `alert` (alertdialog). Form bodies use the inputs' tinted field surface. | All 12 live dialogs checked over CDP in AR (1280) and EN (390): role, title and description wired; focus starts on the safe action or first field; Tab trapped; Escape closes; focus returns; background `aria-hidden` and unpressable; outside press doesn't dismiss confirmations; Escape ignored while busy; Save disabled until a valid change, then loading; Accept disabled until agreed. Footers stay inside the viewport; phones go full screen. |
| Empty states | `ds/status.tsx` (`EmptyState`), `ds/illustrations.tsx`, `kit-empty.tsx` | Sizes compact, section, page. 16 original illustrations in one language (navy line, white bodies, one lime accent; problem states tint warning or error). Ten empty examples and five problem compositions. Optional art, icon, heading, description and up to two actions. | Screenshots at 320–1440, AR and EN. Problems can announce (`role=alert` via `announce`); empty states don't. |
| Tooltips | `ds/float.tsx`, `kit-float.tsx` | Navy, 13px/1.55 text, max 260px, rounded arrow, 8px offset, logical start/end sides, truncated-text helper that also opens on tap. | Opens on keyboard focus with `aria-describedby` (CDP); start/end map correctly in RTL; the edge case stays on screen. |
| Popovers | `ds/float.tsx`, `kit-float.tsx` | Anchored arrow sharing the panel's shadow, three widths, icon/media/footer, selectable and scrollable lists. `ResponsivePopover` uses the approved bottom sheet below 640px. Data-driven `PlayerIdGuideConfig` (game, steps, image, format) with no universal length. | Every popover: named dialog, in view, Escape returns focus (AR 1280, EN 390). Player ID help opens as the bottom sheet on phones. A height-limited panel scrolls only its body. |
| Accordion | `ds/accordion.tsx`, `kit-accordion.tsx` | Signature tiles with a circular plus → lime minus indicator. Variants signature, compact, grouped, rich, summary. Headers: icon, subtitle, count, status, trailing. Nested and dynamic content. | h3 + button with `aria-expanded`/`aria-controls`, labelled regions, arrows/Home/End, Enter/Space (CDP). No panel clipped after opening (11 checked). Dynamic content grows the panel. Mixed AR/EN headings use `dir=auto`. |

**Cards: deferred, not approved, not complete.** The provisional `Card` primitive stays in `ds/card` but is no longer shown on the review page; the Cards section, the round note and the ● menu markers were removed (2026-12-13). No product, gift card, category, package, promo, order, payment, account, homepage or recommendation cards were designed.

**Copy:** the delivery-time, response-time, refund-window and savings claims were removed from the mock copy touched in this round (alerts, cards, selection, FAQ).

**Checks in this round:**
- `npm run check` passes.
- The refined sections were captured at 320, 390, 768, 1024 and 1440 in AR and EN (`.local-review/refine-v2`), with no sideways scroll and no spill.
- Live overlays were captured open (`.local-review/refine-live`, `refine-live2`).
- Reduced motion was emulated over CDP: toast and accordion animations are off and the timer is hidden.
- Contrast of the new text pairs is at least 4.97:1, except disabled text (2.85:1, exempt).

## How it was checked

- **Type and lint:** `npm run check` (tsc + eslint, zero warnings) passes.
- **Layout:** headless Chrome captured the whole page at 320, 360, 390, 768, 1024 and 1440 in Arabic and English (`.local-review/round-four-board-2026-12-13/kit-v2`, `kit-v3`).
  - No page scrolls sideways at any width.
  - The remaining flags are deliberate: visually hidden text (`.ds-sr`), the truncated last breadcrumb, and pager labels that are hidden on phones but kept in the accessible name.
- **Keyboard:** real key events over CDP in headless Chrome for radios, radio cards, segmented, tabs and tooltip. The in-app browser pane can't run these tests, because its window never receives `focus` events.
- **Behaviour:** scripted checks in the browser for dialogs, menus, toasts, chips, accordion, collapsible, pagination, slider, countdown and copy.
- **Contrast:** computed in the page for every badge, counter, chip, tab count, alert title and body, card subtitle, caption and price. All text measures at least 4.5:1 except disabled controls (2.7–3.0:1), which WCAG exempts.
- **Not done:**
  - No screen reader session (NVDA or VoiceOver) was run. The ARIA wiring was read from the DOM, not heard.
  - Reduced motion was not emulated.

Key:
- ✓ verified
- ◐ built and only partly verified
- ✗ not verified

### Foundations, buttons and inputs

| Component | Location | Variants | States | RTL / LTR | Mobile | Accessibility | Status |
|---|---|---|---|---|---|---|---|
| Tokens: colour, type, spacing, radius, heights, icons, elevation, focus, motion, breakpoints, layers | `ds.css` `.ds {}`; shown in `kit-foundations.tsx` | brand, status, text, surface, border | — | ✓ codes kept LTR | ✓ | ✓ text contrast listed on the page | ✓ |
| Button | `ds/button` | primary, secondary, outline, text, danger, icon | default, hover, pressed, focus, disabled, loading | ✓ | ✓ 32 / 40 / 44 | ✓ loading keeps its name | ✓ approved |
| Inputs family | `ds/field`, `phone`, `player-id`, `numeric`, `select`, `picker` | as approved | as approved | ✓ | ✓ page grid fixed at 320 (layout only) | ✓ | ✓ approved, unchanged |

### Selection, tabs, badges and chips

| Component | Location | Variants | States | RTL / LTR | Mobile | Accessibility | Status |
|---|---|---|---|---|---|---|---|
| Checkbox | `ds/choice` | single, with description, group, select-all | unchecked, checked, indeterminate, hover, focus, disabled unchecked, disabled checked, invalid | ✓ | ✓ 40px hit area | ✓ label and description linked; select-all becomes indeterminate (tested) | ✓ |
| Radio | `ds/choice` | vertical, horizontal | checked, hover, focus, disabled, invalid group | ✓ arrows follow the reading direction | ✓ | ✓ selection follows focus; disabled options skipped (CDP) | ✓ |
| Radio card | `ds/choice` | title; title + description; icon; icon + description + trailing; disabled with reason | selected, hover, focus, disabled | ✓ | ✓ | ✓ whole card clickable; arrow keys (CDP) | ✓ |
| Switch | `ds/choice` | label, label + description | on, off, hover, focus, disabled on, disabled off, loading | ✓ thumb moves toward the end | ✓ | ✓ `aria-busy` while saving | ✓ |
| Tabs | `ds/tabs` | track, pills, underline; counts, icons | active, hover, focus, disabled, overflow | ✓ ArrowLeft = next in Arabic (CDP) | ✓ scrolls; arrows hide at each end (tested) | ✓ tablist/tab/tabpanel, Home/End | ✓ active tab width unchanged (measured) |
| Segmented control | `ds/tabs` | 2 or 3 options; text, icon-only, icon + text; full width; 32px | selected, disabled option, focus | ✓ (CDP) | ✓ | ✓ radiogroup; icon-only options have names | ✓ |
| Badges | `ds/badge` | status ×8, availability ×5, promo ×5, product type ×4; subtle, solid, outline, dot; 28 / 24 | static, no hover | ✓ `−20%` kept LTR | ✓ | ✓ icon or dot plus text, never colour alone; all ≥ 4.5:1 | ✓ |
| Counters | `ds/display` `Count`, `NotifyButton` | tab, notification, unread, 99+ | — | ✓ "99+" no longer renders "+99" in Arabic | ✓ | ✓ count in the button's name | ✓ |
| Chips | `ds/badge` | single, multi, icon, count, removable, clear all, scroll | default, selected, hover, focus, disabled | ✓ | ✓ long labels scroll without truncating | ✓ `aria-pressed`; remove buttons named; focus moves to the next chip | ✓ |

### Feedback and cards

| Component | Location | Variants | States | RTL / LTR | Mobile | Accessibility | Status |
|---|---|---|---|---|---|---|---|
| Alert | `ds/feedback` | info, success, warning, error, neutral, loading; title only, no icon, actions, dismissible, long text | — | ✓ | ✓ | ✓ errors use `role=alert`, others `status` | ✓ |
| Toast | `ds/toast` | redesigned: see the refinement table above | | | | | ✓ |
| Card (deferred, provisional, not on the page) | `ds/card` | base, info, link, selectable, icon-led, header + footer, image, compact, elevated, unavailable | hover and focus only on interactive cards | ✓ | ✓ squeezed add-on card fixed at 320 | ✓ selectable card is `role=checkbox` | ✓ |

### Navigation and menus

| Component | Location | Variants | States | RTL / LTR | Mobile | Accessibility | Status |
|---|---|---|---|---|---|---|---|
| Breadcrumbs | `ds/nav` | full, collapsed | — | ✓ separators mirror | ✓ collapses under 640px | ✓ `aria-current` | ◐ expand button not clicked in tests |
| Pagination, previous/next | `ds/nav` | numbered with gaps, mobile summary | current, disabled at the ends | ✓ | ✓ | ✓ next is disabled on the last page (tested) | ✓ |
| Step indicator, stepper | `ds/nav` | horizontal; vertical under 560px | done, current, upcoming | ✓ | ✓ | ✓ `aria-current=step` | ✓ |
| Horizontal and vertical nav | `ds/nav` | icons, counts, groups | current, hover, focus | ✓ | ✓ page overflow at 320–390 fixed | ✓ | ✓ |
| Dropdown, overflow and context menus | `ds/nav` | actions, checkable items, label, separator, danger, disabled with hint | — | ✓ | ✓ 12px collision padding | ✓ Escape returns focus to the trigger (tested) | ✓ |

### Overlays and disclosure

| Component | Location | Variants | States | RTL / LTR | Mobile | Accessibility | Status |
|---|---|---|---|---|---|---|---|
| Dialog | `ds/dialog` | redesigned: see the refinement table above | | | | | ✓ |
| Drawer, bottom sheet | `ds/dialog` | static preview and live trigger | — | ✓ drawer from the end edge | ✓ inside 320×640 | ✓ same dialog behaviour (tested) | ✓ |
| Popover, tooltip | `ds/float` | refined: see the refinement table above | | | | | ✓ |
| Accordion | `ds/accordion` | new signature system: see the refinement table above | | | | | ✓ |
| Collapsible | `ds/dialog` | show more/less | open, closed | ✓ chevron not mirrored | ✓ | ✓ `aria-expanded` (tested) | ✓ |

### Loading and empty states

| Component | Location | Variants | States | RTL / LTR | Mobile | Accessibility | Status |
|---|---|---|---|---|---|---|---|
| Spinner, inline loading, progress | `ds/status` | 4 sizes; determinate, indeterminate, lime | — | ✓ | ✓ | ✓ `role=status`; `progressbar` with values | ◐ reduced-motion CSS present, not emulated |
| Skeletons | `ds/status` | text, image, card, list | — | ✓ | ✓ | ✓ shapes hidden, one "loading" label | ✓ |
| Empty states | `ds/status`, `ds/illustrations` | redesigned: see the refinement table above | | | | | ✓ |

### Data display

| Component | Location | Variants | States | RTL / LTR | Mobile | Accessibility | Status |
|---|---|---|---|---|---|---|---|
| Avatar, group, presence | `ds/display` | image, initials, fallback, 5 sizes, status | — | ✓ | ✓ | ✓ name and status in the label, with a separator per language | ✓ |
| Icon container, divider, section heading | `ds/display` | 7 tones, 4 sizes, round; labelled and vertical divider | — | ✓ | ✓ | ✓ | ✓ |
| List, key-value | `ds/display` | link rows, totals | hover on link rows | ✓ | ✓ | ✓ `dl` | ✓ |
| Table | `ds/display` | stacked cards on phones, scrolling | — | ✓ | ✓ under 640px | ✓ caption; focusable scroll region | ✓ |
| Copy value | `ds/display` | — | copied, failed | ✓ value LTR | ✓ | ✓ when the clipboard is blocked it says so and selects the value (tested) | ✓ |
| Price | `ds/display` | sm, md, lg, discount, free | — | ✓ Latin digits | ✓ | ✓ previous and current price spoken | ✓ |
| Countdown | `ds/display` | full, compact | running, ended | ✓ | ✓ | ✓ `role=timer`, not announced every second | ✓ `endsAt` unit bug fixed (now ms) |
| Range slider | `ds/display` | two thumbs, disabled | — | ✓ minimum on the right in Arabic | ✓ | ✓ thumbs named, value text | ✓ |
| Timeline | `ds/display` | done, current, upcoming | — | ✓ | ✓ | ✓ | ✓ |
| Icon gallery | `kit-data.tsx` | the 62 icons in use | — | ✓ | ✓ | n/a | ✓ |

## Known gaps

- **Stylesheet scope:** `ds-kit.css` is imported by the review page only. Storefront pages that adopt these components must import it, or it must move into the global stylesheet. That decision belongs to when real pages are built.
- **Screen reader:** no screen reader session was run.
- **Reduced motion:** emulated for toasts and the accordion in this round; the older families weren't re-run.
- **Illustrations:** original drawings made for this kit. They should get a designer's eye before production use.
- **Player ID guides:** the game steps on the review page are sample configuration, not verified in-game instructions.
- **Tooltips on touch:** they can't open on touch screens. By design, tooltips only repeat information that is already visible or named.
