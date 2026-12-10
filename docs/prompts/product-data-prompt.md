# Product data prompt (latest version, 2026-12-08)

Paste into any AI model and replace `[GAME NAME]` (e.g. "Free Fire", "Mobile Legends"). The sections follow the dashboard's product tabs in order and keep to their character limits, so each value pastes straight into its field.

Read anything the model marks `VERIFY:` before pasting it in. Package sizes and bonuses change between seasons: check them against the game's store or the provider's item list before adding packages.

```text
You are preparing a product page for GameArc, an Egyptian online store that sells game top-ups and gift cards. Customers are in Egypt and pay in EGP. Write in English and in Arabic (clear Modern Standard Arabic that Egyptians read easily, not a word-for-word translation).

GAME: [GAME NAME]

First, work out the facts about this game: the publisher, the name of the in-game currency (UC, Diamonds, CP…), what the customer must give us to receive a top-up (player ID, server ID, username…), and the package sizes the game officially sells, including any bonus amounts. Use only real, current information. If you are not sure about something, write "VERIFY:" in front of it instead of guessing.

Then answer with EXACTLY the sections below, in this order. Put every field on its own line as "Field name: value" so I can copy each value on its own. Keep every value within its character limit. No extra comments, no markdown tables.

=== 1. CONTENT TAB ===
Kind: TOPUP or GIFT_CARD (TOPUP = charged to the player's account by ID; GIFT_CARD = we send a code)
Category: (suggest one, e.g. Mobile Games, PC Games, Console)
Name (English):
Name (Arabic):
Short description (English): 1–2 sentences under the name, max 200 characters
Short description (Arabic): same, max 200 characters
Slug: lowercase English words joined by hyphens, e.g. pubg-mobile
Full content (English): 3–5 short paragraphs about the game and why to top up here (fast delivery, safe, local payment). Max 20,000 characters. Plain text, a blank line between paragraphs.
Full content (Arabic): same

=== 2. PAGE SECTIONS TAB ===
Tags (exactly 3, each max 30 characters, English | Arabic):
1. ... | ...
2. ... | ...
3. ... | ...
Region note (English): which accounts/regions it works with, max 255 characters
Region note (Arabic): max 255 characters
Notice (English): optional temporary notice, max 1000 characters, or leave empty
Notice (Arabic):
How to buy – steps (4–6 steps, each max 500 characters):
Step 1 (English): ...
Step 1 (Arabic): ...
(continue for every step)
FAQ (6–10 questions customers really ask: where to find the ID, delivery time, wrong ID, refunds, regions, safety):
Q1 (English): ... (max 300 characters)
Q1 (Arabic): ...
A1 (English): ... (max 3000 characters)
A1 (Arabic): ...
(continue for every question)
Terms (English): short purchase terms for this product: digital product, no refund after delivery, the customer is responsible for the correct ID, delivery time. Max 20,000 characters.
Terms (Arabic): same

=== 3. CHECKOUT TAB (what the customer types before paying) ===
List only the fields this game really needs. Allowed kinds: PLAYER_ID, SERVER_ID, USERNAME, EMAIL, PHONE.
For each field:
Kind:
Label (English): max 60 characters
Label (Arabic): max 60 characters
Placeholder: an example value, max 60 characters
Required: yes/no

=== 4. IMAGES TAB ===
Main image alt text (English): max 255 characters
Main image alt text (Arabic): max 255 characters
Image ideas (I will make them myself):
- Main image (square 512 × 512): what it should show
- Banner (wide, for the top of the product page): what it should show
- Card image (for the store grid): what it should show

=== 5. SEO TAB ===
Meta title (English): max 60 characters, include "GameArc" and the currency name
Meta title (Arabic): max 60 characters
Meta description (English): max 160 characters, mention Egypt, EGP, instant delivery
Meta description (Arabic): max 160 characters

=== 6. PACKAGES PLAN (for later, no prices) ===
Package groups (headings on the store, e.g. "UC" and "Royal Pass"), one per line:
Name (English) | Name (Arabic) | Group picture idea (square, used for every package in the group that has no picture of its own, e.g. "a pile of UC coins on a dark background")
Regions this game is sold in (Global, or the separate regions/servers the game really has), one per line:
Region | Region picture idea (square, used for that region's packages that have no group or package picture)
Then every package the game officially sells, smallest first, one per line:
Name (English) | Name (Arabic) | Group | Units | Bonus units (0 if none) | Bonus line (English, max 40) | Bonus line (Arabic, max 40) | Needs its own picture? (yes only if it should look different from its group, e.g. the biggest pack)
Example: 5549 + 200 UC | 5549 + 200 شدة | UC | 5549 | 200 | +200 bonus | +200 مجاناً | no
Include passes or memberships (weekly or monthly passes, Royal Pass…) in their own group with Units = 1.
```
