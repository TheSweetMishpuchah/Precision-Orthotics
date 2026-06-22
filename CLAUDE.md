# Precision Orthotics — project notes

Static site (GitHub Pages) + Google Apps Script backend + Google Sheets DB.
No build step — plain HTML/CSS/vanilla JS so a non-technical owner can edit it.

## Architecture
- **Frontend:** static pages in repo root; shared logic in `assets/js/`.
- **Backend:** `backend/Code.gs` deployed as an Apps Script Web App. Frontend calls
  it via `fetch` (POST, `text/plain` body to dodge CORS preflight) in `assets/js/api.js`.
- **Demo mode:** when `PO_CONFIG.backend.url` is empty, `api.js` simulates the whole
  backend in `localStorage` so the site is fully clickable without deployment.
- **DB:** Google Sheet auto-created by `setup()`. Tabs: Customers, Sessions, Forms,
  Orders, Reviews, Contacts.

## Key contracts
- `assets/js/config.js` (`window.PO_CONFIG`) is the single source of editable content
  (brand, contact, pricing, quiz, order form, FAQ, emails-as-text, etc.).
- Quiz → order-form mapping: each quiz question's `mapsTo` names an order-form field
  (`config.orderForm`). `PO.buildPrefillFromQuiz()` in `common.js` does the mapping.
  `mapsTo:"notes"` appends to `additional_instructions`; `mapsTo:"address"` expands to
  the address_* fields.
- Pricing: `PO.computeTotals(qty, addonKeys)` — first pair `firstPairPrice`, each extra
  `additionalPairPrice`; `ucbl` addon is per-pair.
- Auth: token in `localStorage` (`po_token`), validated by backend Sessions sheet.
- Admin: `role === "admin"` on the Customers row. Bootstrapped in `setup()`.

## Email (backend)
- `emailOrderToBusiness` — renders the official lab form (table + PDF attachment) to
  `CONFIG.BUSINESS_EMAIL`.
- `emailReceiptToCustomer` — receipt + how-it-works + break-in instructions.
- Contact form emails business + auto-confirms to sender.
- Backend has its own `CONFIG` (email text, how-it-works, break-in, FORM_FIELDS) since
  it can't read the frontend config — keep wording in sync if it matters.

## Payments
Stripe Checkout (hosted). `createCheckout` makes a session; success returns to
`order.html?paid=1&session_id=…`; `confirmCheckout` verifies + finalizes + emails.
Secret key in Apps Script **Script Properties** (`STRIPE_SECRET_KEY`), never in repo.
GAS can't read request headers, so we verify via session retrieval, not webhooks.

## Placeholders to replace (⚠️ in config.js and Code.gs CONFIG)
business email, contact phone/IG/email/location, lab return address, backend URL,
Stripe keys, podiatrist name.

## Deploy
GitHub Pages from repo root (`.nojekyll` present). Backend: see `backend/SETUP.md`.
Re-deploy Apps Script as a **new version** after editing `Code.gs`.
