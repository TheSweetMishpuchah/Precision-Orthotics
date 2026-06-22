/* ============================================================================
   PRECISION ORTHOTICS — COMMON / SHARED UI
   Renders the nav + footer on every page, the translate button, toasts,
   modals, scroll animations, the animated logo, and shared helpers.
   ============================================================================ */

window.PO = (function () {
  const CFG = window.PO_CONFIG;
  let _user = undefined; // undefined = not loaded yet, null = signed out

  /* ---------- tiny helpers ---------- */
  function el(tag, attrs = {}, html) {
    const n = document.createElement(tag);
    for (const k in attrs) {
      if (k === "class") n.className = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else if (k.startsWith("on") && typeof attrs[k] === "function") n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    if (html != null) n.innerHTML = html;
    return n;
  }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const money = (n) => CFG.pricing.currencySymbol + Number(n || 0).toFixed(2);
  const $ = (sel, root = document) => root.querySelector(sel);

  /* ---------- toast ---------- */
  function toast(msg, type = "", title) {
    let wrap = $("#toast-wrap");
    if (!wrap) { wrap = el("div", { id: "toast-wrap" }); document.body.appendChild(wrap); }
    const t = el("div", { class: "toast " + type },
      (title ? `<strong>${esc(title)}</strong>` : "") + esc(msg));
    wrap.appendChild(t);
    setTimeout(() => { t.style.opacity = "0"; t.style.transform = "translateX(40px)"; setTimeout(() => t.remove(), 400); }, 4200);
  }

  /* ---------- modal ---------- */
  function modal(innerHtml) {
    let overlay = $("#po-modal");
    if (!overlay) {
      overlay = el("div", { id: "po-modal", class: "modal-overlay" });
      overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
      document.body.appendChild(overlay);
    }
    overlay.innerHTML = `<div class="modal"><button class="modal-close" aria-label="Close">&times;</button>${innerHtml}</div>`;
    overlay.querySelector(".modal-close").addEventListener("click", closeModal);
    overlay.classList.add("open");
    return overlay;
  }
  function closeModal() { const o = $("#po-modal"); if (o) o.classList.remove("open"); }

  /* ---------- animated logo ---------- */
  function logoHtml(hero) {
    const name = CFG.brand.name;
    // split into two words for two-tone styling: "Precision Orthotics"
    const parts = name.split(" ");
    const first = parts.shift();
    const rest = parts.join(" ");
    return `<span class="po-logo ${hero ? "po-logo--hero" : ""}">
      <span class="mark"><i class="ti ti-walk"></i></span>
      <span class="wordmark">${esc(first)} <span>${esc(rest)}</span><small>Custom Orthotics</small></span>
    </span>`;
  }

  /* ---------- navigation ---------- */
  // Edit nav items here:
  const NAV = [
    { label: "Home",      href: "index.html" },
    { label: "How It Works", href: "order.html#how" },
    { label: "Take the Quiz", href: "quiz.html" },
    { label: "Order",     href: "order.html" },
    { label: "Reviews",   href: "index.html#reviews" },
    { label: "FAQ",       href: "faq.html" },
    { label: "Contact",   href: "contact.html" },
  ];

  function renderHeader() {
    const header = $("#site-header");
    if (!header) return;
    const here = (location.pathname.split("/").pop() || "index.html");
    const links = NAV.map(n => {
      const file = n.href.split("#")[0];
      const active = file === here ? "active" : "";
      return `<li><a href="${n.href}" class="${active}">${esc(n.label)}</a></li>`;
    }).join("");

    header.innerHTML = `
      <div class="nav">
        <div class="nav-inner">
          <a href="index.html" class="nav-logo" aria-label="${esc(CFG.brand.name)} home">${logoHtml(false)}</a>
          <button class="nav-toggle" aria-label="Menu"><i class="ti ti-menu-2"></i></button>
          <ul class="nav-links" id="nav-links">
            ${links}
            <li class="nav-acct-mobile"></li>
          </ul>
          <div class="nav-right">
            <div id="po-translate">
              <button class="translate-btn" id="translate-toggle"><i class="ti ti-world"></i> Language</button>
              <div id="google_translate_element"></div>
            </div>
            <span id="nav-account"></span>
          </div>
        </div>
      </div>`;

    // mobile toggle
    $(".nav-toggle").addEventListener("click", () => $("#nav-links").classList.toggle("open"));
    // translate toggle
    $("#translate-toggle").addEventListener("click", () => $("#google_translate_element").classList.toggle("show"));

    renderAccountNav();
    initTranslate();
  }

  function renderAccountNav() {
    const slot = $("#nav-account");
    if (!slot) return;
    if (_user) {
      const adminLink = _user.role === "admin" ? `<a href="admin.html" class="btn btn-ghost" style="padding:8px 16px;">Admin</a>` : "";
      slot.innerHTML = `${adminLink} <a href="account.html" class="btn btn-primary" style="padding:9px 18px;"><i class="ti ti-user"></i> My Account</a>`;
    } else {
      slot.innerHTML = `<a href="account.html" class="btn btn-primary" style="padding:9px 18px;">Sign In</a>`;
    }
  }

  /* ---------- footer ---------- */
  function renderFooter() {
    const f = document.querySelector("footer.site-footer");
    if (!f) return;
    const c = CFG.contact;
    f.innerHTML = `
      <div class="footer-inner">
        <div>
          ${logoHtml(false)}
          <p style="margin-top:14px;max-width:320px;color:#a9cde3;">${esc(CFG.brand.tagline)} Podiatry backed and crafted just for you.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <a href="index.html">Home</a>
          <a href="quiz.html">Take the Quiz</a>
          <a href="order.html">Order</a>
          <a href="faq.html">FAQ</a>
          <a href="contact.html">Contact</a>
        </div>
        <div>
          <h4>Get in touch</h4>
          <a href="tel:${esc(c.phone)}"><i class="ti ti-phone"></i> ${esc(c.phone)}</a>
          <a href="mailto:${esc(c.email)}"><i class="ti ti-mail"></i> ${esc(c.email)}</a>
          <a href="${esc(c.instagramUrl)}" target="_blank" rel="noopener"><i class="ti ti-brand-instagram"></i> ${esc(c.instagram)}</a>
          <span style="display:block;padding:4px 0;color:#a9cde3;"><i class="ti ti-map-pin"></i> ${esc(c.location)}</span>
        </div>
      </div>
      <div class="footer-bottom">© ${new Date().getFullYear()} ${esc(CFG.brand.name)}. All rights reserved. · We accept FSA, HSA, Credit & Debit cards.</div>`;
  }

  /* ---------- Google Translate ---------- */
  function initTranslate() {
    if (window.__poTranslateInit) return;
    window.__poTranslateInit = true;
    window.googleTranslateElementInit = function () {
      new google.translate.TranslateElement({ pageLanguage: "en", layout: google.translate.TranslateElement.InlineLayout.SIMPLE }, "google_translate_element");
    };
    const s = el("script", { src: "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit" });
    document.body.appendChild(s);
  }

  /* ---------- scroll reveal ---------- */
  function initReveal() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(n => io.observe(n));
  }

  /* ---------- auth ---------- */
  async function loadUser() {
    try { _user = await PO_API.me(); } catch { _user = null; }
    renderAccountNav();
    document.dispatchEvent(new CustomEvent("po:user", { detail: _user }));
    return _user;
  }
  function getUser() { return _user; }
  async function requireLogin(redirectMsg) {
    const u = await loadUser();
    if (!u) {
      sessionStorage.setItem("po_after_login", location.pathname.split("/").pop() + location.hash);
      if (redirectMsg) sessionStorage.setItem("po_login_msg", redirectMsg);
      location.href = "account.html";
      return null;
    }
    return u;
  }

  /* ---------- pricing ---------- */
  function computeTotals(quantity, addonsPerPair) {
    quantity = Math.max(1, parseInt(quantity || 1, 10));
    const p = CFG.pricing;
    let base = p.firstPairPrice + (quantity - 1) * p.additionalPairPrice;
    const addonEach = (addonsPerPair || []).reduce((sum, key) => sum + (p.addons[key] ? p.addons[key].price : 0), 0);
    const addonTotal = addonEach * quantity;
    const subtotal = base + addonTotal;
    const shipping = p.shippingFee || 0;
    const total = subtotal + shipping;
    return { quantity, base, addonEach, addonTotal, subtotal, shipping, total,
             lines: buildPriceLines(quantity, base, addonsPerPair, addonEach, shipping) };
  }
  function buildPriceLines(qty, base, addons, addonEach, shipping) {
    const p = CFG.pricing; const lines = [];
    lines.push({ label: `First pair`, amount: p.firstPairPrice });
    if (qty > 1) lines.push({ label: `${qty - 1} additional pair${qty - 1 > 1 ? "s" : ""} (${money(p.additionalPairPrice)} each)`, amount: (qty - 1) * p.additionalPairPrice });
    (addons || []).forEach(key => { if (p.addons[key]) lines.push({ label: `${p.addons[key].label} × ${qty}`, amount: p.addons[key].price * qty }); });
    if (shipping > 0) lines.push({ label: "Shipping", amount: shipping });
    return lines;
  }

  /* ---------- quiz -> order form mapping ----------
     Turns the quiz answers object {questionId: value} into a flat object of
     order-form field values, following each quiz question's mapsTo. */
  function buildPrefillFromQuiz(answers) {
    const out = {};
    const notes = [];
    const quiz = CFG.quiz.questions;
    quiz.forEach(q => {
      const v = answers[q.id];
      if (v == null || v === "" || (Array.isArray(v) && v.length === 0)) return;
      if (q.mapsTo === "notes") {
        notes.push(`${q.question} ${Array.isArray(v) ? v.join(", ") : v}`);
      } else if (q.mapsTo === "address" && typeof v === "object") {
        Object.assign(out, {
          address_line1: v.line1 || "", address_line2: v.line2 || "",
          city: v.city || "", state: v.state || "", country: v.country || "", postal_code: v.postal_code || "",
        });
      } else if (q.mapsTo) {
        out[q.mapsTo] = v;
        // carry the heel-lift mm value if present
        if (q.id === "modifications" && answers.__heel_lift_value) out.heel_lift_value = answers.__heel_lift_value;
      }
      // ucbl addon chosen in quiz
      if (q.addon && answers.__addon_ucbl) out.ucbl = true;
    });
    if (notes.length) {
      const existing = out.additional_instructions ? out.additional_instructions + "\n" : "";
      out.additional_instructions = existing + notes.join("\n");
    }
    return out;
  }

  /* ---------- quiz storage (persists pre-account answers) ---------- */
  const QUIZ_KEY = "po_quiz_answers";
  function saveQuizAnswers(a) { localStorage.setItem(QUIZ_KEY, JSON.stringify(a)); }
  function loadQuizAnswers() { try { return JSON.parse(localStorage.getItem(QUIZ_KEY)) || null; } catch { return null; } }
  function clearQuizAnswers() { localStorage.removeItem(QUIZ_KEY); }

  /* ---------- boot ---------- */
  function boot() {
    renderHeader();
    renderFooter();
    initReveal();
    loadUser();
  }
  document.addEventListener("DOMContentLoaded", boot);

  return { el, esc, money, $, toast, modal, closeModal, logoHtml,
           getUser, loadUser, requireLogin, renderAccountNav,
           computeTotals, buildPrefillFromQuiz,
           saveQuizAnswers, loadQuizAnswers, clearQuizAnswers, initReveal, CFG };
})();
