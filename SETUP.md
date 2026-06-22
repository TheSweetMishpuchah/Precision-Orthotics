# Backend & Payments Setup

Step-by-step for connecting the Google Apps Script backend and (optionally) Stripe.

## A. Backend (accounts, orders, reviews, emails)

1. **Create the project**
   - Go to <https://script.google.com> → **New project**.
   - Delete the sample code, paste in everything from `Code.gs`, and **rename** the project (e.g. "Precision Orthotics Backend").

2. **Edit the CONFIG block** at the top of `Code.gs`:
   - `BUSINESS_EMAIL` — where you receive orders and contact messages.
   - `SITE_URL` — your live GitHub Pages URL, **no trailing slash** (e.g. `https://yourname.github.io/Precision-Orthotics`).
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` — your admin login (use a strong password).
   - `LAB_RETURN_ADDRESS` — the lab address (optional; shown as a "just in case" reference).

3. **Run setup once**
   - In the editor toolbar, choose the function `setup` and click **Run**.
   - Approve the permission prompts (Google will warn it's an unverified app you made — choose *Advanced → Go to project*).
   - This creates a Google Sheet "database" and your admin account.

4. **Deploy as a Web app**
   - **Deploy → New deployment → ⚙ → Web app**.
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**
   - **Deploy**, then **copy the Web app URL** (ends in `/exec`).

5. **Connect the website**
   - Open `assets/js/config.js`, set `backend.url` to that `/exec` URL.
   - Also set `email.businessInbox` to your email.
   - Commit & push. Done — the site now uses the live backend.

> **Whenever you change `Code.gs`:** Deploy → **Manage deployments** → edit (✏️) → **Version: New version** → **Deploy**. (Editing alone doesn't update the live URL.)

### Email sending limits
A normal Gmail account can send ~100 emails/day; Google Workspace ~1,500/day. That's plenty to start. Emails come *from* the Google account that owns the script.

---

## B. Payments (Stripe) — add when ready

Stripe accepts **FSA, HSA, credit and debit** cards automatically — they all run on
the same card networks. We use **Stripe Checkout** (Stripe's secure hosted page), so
card details never touch your site.

1. **Create a Stripe account** at <https://stripe.com> and finish activation.
2. **Get your keys:** Stripe Dashboard → **Developers → API keys**.
   - Copy the **Secret key** (`sk_live_...`) and **Publishable key** (`pk_live_...`).
   - (Use the `sk_test_…`/`pk_test_…` keys first to test without real charges.)
3. **Store the secret key safely** (never in the website code):
   - Apps Script → **Project Settings (⚙) → Script Properties → Add property**
   - Name: `STRIPE_SECRET_KEY`  Value: your `sk_live_...` key → **Save**.
4. **Turn it on in the website:** in `assets/js/config.js`:
   ```js
   stripe: { enabled: true, publishableKey: "pk_live_xxx" }
   ```
5. **Re-deploy** the Apps Script (Manage deployments → new version).

### How the payment flow works
1. Customer clicks **Place Order** → backend creates a Stripe Checkout session and returns its URL.
2. Customer is redirected to Stripe's secure page and pays.
3. Stripe sends them back to `order.html?paid=1&session_id=…`.
4. The site calls `confirmCheckout`, which verifies the payment with Stripe, marks the order **paid**, emails you the completed lab form, and emails the customer their receipt + instructions.

> **FSA/HSA note:** No processor can technically *restrict* to only FSA/HSA cards —
> they look identical to normal cards. We accept cards only (no other methods) and the
> emailed receipt is itemized so customers can submit it for FSA/HSA reimbursement.

---

## Troubleshooting
- **"Backend not set up yet"** — run `setup()` once.
- **Login works but nothing saves** — make sure you pasted the `/exec` URL (not the editor URL) into `config.js`, and that access is set to **Anyone**.
- **Changes to `Code.gs` not taking effect** — deploy a **new version** (see note above).
- **No emails arriving** — check spam, and confirm `BUSINESS_EMAIL` is correct. The first send may prompt extra Gmail permission.
