# Precision Orthotics — Website

A modern, animated, podiatry-backed website for ordering custom orthotics.
Customers take a foot quiz → it auto-fills the lab's official order form → they
create an account and order → you receive the completed form by email to print
and ship. Includes accounts, order history, saved/reorderable forms, review
moderation, an admin panel, a contact form, FAQ, and one-click translation.

> **Brand name:** Precision Orthotics · **Pricing:** $220 first pair, $130 each additional pair

---

## 🧩 How the pieces fit together

| Piece | Job | Cost |
|------|-----|------|
| **GitHub Pages** | Hosts the website (everything in this repo) | Free |
| **Google Apps Script** (`backend/Code.gs`) | The "engine": accounts, orders, reviews, emails, payments | Free |
| **Google Sheets** | Your database (auto-created) — every customer, order & review | Free |
| **Gmail** | Sends you the order form + sends customers receipts/instructions | Free |
| **Stripe** | FSA / HSA / Credit / Debit payments (optional, add later) | Pay-per-use |

**The site works right now in "demo mode"** (data saved in your browser) so you
can click through everything before connecting the backend.

---

## ✅ Part 1 — Put the site online (GitHub Pages)

1. Push this repo to GitHub (branch `claude/determined-ride-ky07dp`, or merge to `main`).
2. On GitHub: **Settings → Pages → Build and deployment → Source: "Deploy from a branch"**, pick your branch and `/ (root)`, **Save**.
3. After a minute your site is live at `https://YOURUSERNAME.github.io/Precision-Orthotics/`.

That's it — the site is live (in demo mode until you do Part 2).

---

## ✅ Part 2 — Connect the backend (accounts, orders, emails)

Open **`backend/Code.gs`** and follow the **QUICK SETUP** steps at the top.
In short:

1. Go to [script.google.com](https://script.google.com) → **New project** → paste in `backend/Code.gs`.
2. Edit the `CONFIG` block (your email, your live website URL, admin login).
3. Run the `setup()` function once (allow permissions). This creates the database + your admin account.
4. **Deploy → New deployment → Web app** (Execute as: **Me**, Access: **Anyone**). Copy the `/exec` URL.
5. Paste that URL into **`assets/js/config.js` → `backend.url`** and push.

Now accounts, orders, reviews, and emails are all live.

---

## ✅ Part 3 — Turn on payments (Stripe) — *when you're ready*

FSA/HSA cards work automatically through Stripe (they're regular card-network cards).
See **`backend/SETUP.md`** for the click-by-click. Short version:

1. Create a free [Stripe](https://stripe.com) account.
2. In Apps Script: **Project Settings → Script Properties → add** `STRIPE_SECRET_KEY` = your secret key (`sk_live_...`).
3. In `assets/js/config.js` set `stripe.enabled: true` and paste your `publishableKey`.
4. Re-deploy the Apps Script (Manage deployments → edit → new version).

Until then, orders still work — they're recorded and emailed to you without charging.

---

## ✏️ Editing the site (no coding needed for most things)

**Almost everything lives in one file: [`assets/js/config.js`](assets/js/config.js).**
Open it and edit the text between the quotation marks. Look for **⚠️ PLACEHOLDER**
to find the things to replace later (email, phone, Instagram, lab address, Stripe).

| I want to change... | Where |
|---|---|
| Prices | `config.js → pricing` |
| Phone / email / Instagram / location | `config.js → contact` |
| Quiz questions (add/remove/edit) | `config.js → quiz.questions` |
| The lab order form fields | `config.js → orderForm` |
| FAQ questions | `config.js → faq` |
| Homepage text / podiatrist blurb | `config.js → home` and `podiatrist` |
| "How it works" steps & break-in instructions | `config.js → howItWorks`, `breakIn` |
| Colors / overall look | `assets/css/styles.css` (top `:root` block) |
| Email wording | `backend/Code.gs → CONFIG` |

> Tip: the quiz and order form are linked by `mapsTo`. A quiz question with
> `mapsTo: "type"` fills the order-form field named `type`. Keep those names matching.

---

## 🔐 Your admin account

After backend setup, sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you set in
`Code.gs`. The **Admin** button appears in the menu. From there you can:
- **Approve or discard reviews** before they appear on the homepage.
- **Manage accounts** — change roles, reset a customer's password, or remove an account.

*(In demo mode, sign in with `admin@demo.com` / `admin123` to preview the admin panel.)*

---

## 📁 Project structure

```
index.html        Home (hero, how-it-works, types, about, pricing, reviews)
quiz.html         Foot quiz (saves answers, builds the order form)
order.html        Order page (tailored form, pricing, checkout, instructions)
account.html      Sign in / register, order history, saved/reorder forms
admin.html        Admin panel (reviews + accounts)
faq.html          FAQ
contact.html      Contact info + contact form
assets/css/styles.css   Theme & components
assets/js/config.js     ⭐ Main editable settings
assets/js/api.js        Talks to the backend (demo fallback built in)
assets/js/common.js     Nav, footer, translate, helpers
assets/js/*.js          Page logic
backend/Code.gs         Google Apps Script backend
backend/SETUP.md        Backend + Stripe setup guide
```
