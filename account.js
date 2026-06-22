/* ============================================================================
   PRECISION ORTHOTICS — ACCOUNT
   Sign in / register, order history, and saved forms (reorder).
   ============================================================================ */
(function () {
  const C = PO.CFG, esc = PO.esc, money = PO.money, $ = PO.$;

  // login message carried from a redirect (e.g. "sign in to finish order")
  const carried = sessionStorage.getItem("po_login_msg");
  if (carried) { $("#auth-msg").textContent = carried; sessionStorage.removeItem("po_login_msg"); }
  if (PO_API.isDemo()) {
    $("#demo-hint").innerHTML = "Demo mode (no backend connected yet). Try admin login <strong>admin@demo.com / admin123</strong>, or create any account — data is saved in this browser only.";
  }

  /* tab switching */
  const tabLogin = $("#tab-login"), tabReg = $("#tab-register");
  tabLogin.addEventListener("click", () => { tabLogin.classList.add("active"); tabReg.classList.remove("active"); $("#login-form").classList.remove("hidden"); $("#register-form").classList.add("hidden"); });
  tabReg.addEventListener("click", () => { tabReg.classList.add("active"); tabLogin.classList.remove("active"); $("#register-form").classList.remove("hidden"); $("#login-form").classList.add("hidden"); });

  function afterLogin() {
    const dest = sessionStorage.getItem("po_after_login");
    if (dest) { sessionStorage.removeItem("po_after_login"); location.href = dest; return true; }
    return false;
  }

  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button"); btn.disabled = true; btn.textContent = "Signing in...";
    try {
      await PO_API.login({ email: $("#li-email").value, password: $("#li-pass").value });
      await PO.loadUser();
      PO.toast("Welcome back!", "success");
      if (!afterLogin()) showDashboard();
    } catch (err) { PO.toast(err.message, "error"); btn.disabled = false; btn.textContent = "Sign In"; }
  });

  $("#register-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button"); btn.disabled = true; btn.textContent = "Creating...";
    try {
      await PO_API.register({ name: $("#rg-name").value.trim(), email: $("#rg-email").value, password: $("#rg-pass").value });
      await PO.loadUser();
      PO.toast("Account created — welcome to Precision Orthotics!", "success");
      if (!afterLogin()) showDashboard();
    } catch (err) { PO.toast(err.message, "error"); btn.disabled = false; btn.textContent = "Create Account"; }
  });

  $("#logout-btn").addEventListener("click", async () => {
    PO_API.logout(); await PO.loadUser();
    $("#dash-section").classList.add("hidden"); $("#auth-section").classList.remove("hidden");
    PO.toast("Signed out.", "success");
  });

  /* dashboard */
  async function showDashboard() {
    const user = PO.getUser();
    if (!user) return;
    $("#auth-section").classList.add("hidden");
    $("#dash-section").classList.remove("hidden");
    $("#welcome-name").textContent = "Hello, " + (user.name || user.email);

    const [orders, forms] = await Promise.all([PO_API.getOrders(), PO_API.getForms()]);

    /* orders */
    const ol = $("#orders-list");
    if (!orders.length) ol.innerHTML = `<p style="color:var(--muted);">No orders yet. <a href="quiz.html" style="color:var(--blue-600);font-weight:600;">Take the quiz</a> to get started.</p>`;
    else ol.innerHTML = orders.map(o => {
      const d = new Date(o.created);
      const statusClass = o.status === "paid" ? "status-paid" : o.status === "shipped" ? "status-shipped" : "status-received";
      return `<div class="order-row">
        <div class="or-top">
          <strong>${esc(o.label || "Custom Orthotics")}</strong>
          <span class="status-chip ${statusClass}">${esc(o.status || "received")}</span>
        </div>
        <div class="or-detail">Order ${esc(o.id)} · ${d.toLocaleDateString()} · ${o.quantity || 1} pair(s) · <strong>${money(o.totals ? o.totals.total : 0)}</strong></div>
        <button class="btn btn-ghost" style="margin-top:12px;padding:9px 18px;" data-reorder="${o.formId ? esc(o.formId) : ""}" data-order='${esc(JSON.stringify(o.form || {}))}'><i class="ti ti-rotate-clockwise"></i> Reorder</button>
      </div>`;
    }).join("");
    ol.querySelectorAll("[data-reorder]").forEach(b => b.addEventListener("click", () => reorderFromOrder(b)));

    /* saved forms */
    const fl = $("#forms-list");
    if (!forms.length) fl.innerHTML = `<p style="color:var(--muted);">No saved forms yet.</p>`;
    else fl.innerHTML = forms.map(f => {
      const d = new Date(f.created);
      const summary = formSummary(f.form);
      return `<div class="order-row">
        <div class="or-top"><strong>${esc(f.label || "My Orthotics")}</strong><span style="color:var(--muted);font-size:.82rem;">${d.toLocaleDateString()}</span></div>
        <div class="or-detail">${summary}</div>
        <a class="btn btn-primary" style="margin-top:12px;padding:9px 18px;" href="order.html?reorder=${encodeURIComponent(f.id)}"><i class="ti ti-shopping-cart"></i> Reorder this</a>
      </div>`;
    }).join("");
  }

  function formSummary(f) {
    if (!f) return "";
    const bits = [];
    if (f.type) bits.push("Type: " + (Array.isArray(f.type) ? f.type.join(", ") : f.type));
    if (f.top_cover) bits.push("Top: " + f.top_cover);
    if (f.bottom_cover) bits.push("Bottom: " + f.bottom_cover);
    const mods = Array.isArray(f.modifications) ? f.modifications : [];
    if (mods.length) bits.push(mods.length + " modification(s)");
    return esc(bits.join(" · "));
  }

  function reorderFromOrder(btn) {
    const fid = btn.getAttribute("data-reorder");
    if (fid) { location.href = "order.html?reorder=" + encodeURIComponent(fid); return; }
    // no saved form id — stash the order's form as a draft and resume on order page
    try {
      const form = JSON.parse(btn.getAttribute("data-order") || "{}");
      localStorage.setItem("po_order_draft", JSON.stringify({ form, qty: 1 }));
      sessionStorage.setItem("po_resume_order", "1");
    } catch {}
    location.href = "order.html";
  }

  /* boot: if already logged in, show dashboard */
  document.addEventListener("po:user", (e) => { if (e.detail) showDashboard(); });
  if (PO.getUser()) showDashboard();
})();
