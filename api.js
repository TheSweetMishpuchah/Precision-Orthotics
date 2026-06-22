/* ============================================================================
   PRECISION ORTHOTICS — API LAYER
   ----------------------------------------------------------------------------
   Talks to the Google Apps Script backend (set PO_CONFIG.backend.url).

   IF no backend URL is set, everything runs in "DEMO MODE" using the browser's
   own storage so you can click through the entire site (sign up, order, leave
   reviews, admin) before the backend is deployed. Demo data is per-browser and
   not shared — it's only for previewing.
   ============================================================================ */

window.PO_API = (function () {
  const CFG = window.PO_CONFIG;
  const hasBackend = () => CFG.backend && CFG.backend.url && CFG.backend.url.trim().length > 0;

  /* ---- token storage ---- */
  const TOKEN_KEY = "po_token";
  const getToken = () => localStorage.getItem(TOKEN_KEY) || "";
  const setToken = (t) => t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY);

  /* ---- live backend call ----
     POST as text/plain to avoid CORS preflight against Apps Script. */
  async function call(action, payload) {
    const res = await fetch(CFG.backend.url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, token: getToken(), payload: payload || {} }),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Something went wrong.");
    return data.result;
  }

  /* ========================================================================
     DEMO MODE  (localStorage-backed simulation)
     ======================================================================== */
  const DB = {
    read(k, def) { try { return JSON.parse(localStorage.getItem("po_demo_" + k)) ?? def; } catch { return def; } },
    write(k, v) { localStorage.setItem("po_demo_" + k, JSON.stringify(v)); },
  };
  function uid() { return "id_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
  function demoHash(s) { let h = 0; for (let i = 0; i < s.length; i++) { h = (h << 5) - h + s.charCodeAt(i); h |= 0; } return "h" + h; }

  function seedAdmin() {
    let users = DB.read("users", null);
    if (!users) {
      users = [{
        id: "admin", name: "Site Admin", email: "admin@demo.com",
        pass: demoHash("admin123"), role: "admin", created: Date.now(),
      }];
      DB.write("users", users);
    }
    return users;
  }

  const demo = {
    register({ name, email, password }) {
      const users = seedAdmin();
      email = (email || "").toLowerCase().trim();
      if (!email || !password) throw new Error("Email and password are required.");
      if (users.find(u => u.email === email)) throw new Error("An account with this email already exists.");
      const user = { id: uid(), name, email, pass: demoHash(password), role: "customer", created: Date.now() };
      users.push(user); DB.write("users", users);
      const token = "demo_" + user.id; setToken(token);
      return { token, user: publicUser(user) };
    },
    login({ email, password }) {
      const users = seedAdmin();
      email = (email || "").toLowerCase().trim();
      const user = users.find(u => u.email === email);
      if (!user || user.pass !== demoHash(password)) throw new Error("Incorrect email or password.");
      const token = "demo_" + user.id; setToken(token);
      return { token, user: publicUser(user) };
    },
    me() {
      const t = getToken(); if (!t.startsWith("demo_")) return null;
      const id = t.slice(5);
      const user = seedAdmin().find(u => u.id === id);
      return user ? publicUser(user) : null;
    },
    saveForm({ label, form, pricingSnapshot }) {
      const u = demo.me(); if (!u) throw new Error("Please sign in.");
      const forms = DB.read("forms", []);
      const rec = { id: uid(), userId: u.id, label: label || "My Orthotics", form, pricingSnapshot, created: Date.now() };
      forms.push(rec); DB.write("forms", forms);
      return rec;
    },
    getForms() {
      const u = demo.me(); if (!u) return [];
      return DB.read("forms", []).filter(f => f.userId === u.id).sort((a, b) => b.created - a.created);
    },
    placeOrder({ formId, form, quantity, totals, label }) {
      const u = demo.me(); if (!u) throw new Error("Please sign in.");
      const orders = DB.read("orders", []);
      const order = {
        id: "PO-" + Date.now().toString().slice(-6), userId: u.id, formId: formId || null,
        form, quantity, totals, label: label || "Custom Orthotics", status: CFG.stripe.enabled ? "paid" : "received",
        created: Date.now(),
      };
      orders.push(order); DB.write("orders", orders);
      // also save the form as a reusable template if it isn't already
      if (!formId) demo.saveForm({ label: order.label, form, pricingSnapshot: totals });
      return order;
    },
    getOrders() {
      const u = demo.me(); if (!u) return [];
      return DB.read("orders", []).filter(o => o.userId === u.id).sort((a, b) => b.created - a.created);
    },
    submitReview({ name, rating, text }) {
      const reviews = DB.read("reviews", []);
      const r = { id: uid(), name, rating, text, status: "pending", created: Date.now() };
      reviews.push(r); DB.write("reviews", reviews);
      return r;
    },
    getApprovedReviews() { return DB.read("reviews", []).filter(r => r.status === "approved").sort((a, b) => b.created - a.created); },
    contact({ name, email, message }) {
      const msgs = DB.read("contacts", []);
      msgs.push({ id: uid(), name, email, message, created: Date.now() }); DB.write("contacts", msgs);
      return { ok: true };
    },
    /* admin */
    adminGuard() { const u = demo.me(); if (!u || u.role !== "admin") throw new Error("Admin access required."); return u; },
    adminPendingReviews() { demo.adminGuard(); return DB.read("reviews", []).sort((a, b) => b.created - a.created); },
    adminSetReview({ id, status }) {
      demo.adminGuard();
      const reviews = DB.read("reviews", []);
      const r = reviews.find(x => x.id === id); if (r) r.status = status;
      DB.write("reviews", reviews); return r;
    },
    adminUsers() { return demo.adminGuard(), DB.read("users", []).map(publicUser); },
    adminUpdateUser({ id, role, name, resetPassword }) {
      demo.adminGuard();
      const users = DB.read("users", []);
      const u = users.find(x => x.id === id); if (!u) throw new Error("User not found.");
      if (role) u.role = role;
      if (name) u.name = name;
      if (resetPassword) u.pass = demoHash(resetPassword);
      DB.write("users", users); return publicUser(u);
    },
    adminDeleteUser({ id }) {
      demo.adminGuard();
      let users = DB.read("users", []); users = users.filter(u => u.id !== id);
      DB.write("users", users); return { ok: true };
    },
  };
  function publicUser(u) { return { id: u.id, name: u.name, email: u.email, role: u.role, created: u.created }; }

  /* ========================================================================
     PUBLIC API  (routes to backend when configured, else demo)
     ======================================================================== */
  function route(action, payload, demoFn) {
    if (hasBackend()) return call(action, payload);
    return new Promise((resolve, reject) => {
      try { resolve(demoFn()); } catch (e) { reject(e); }
    });
  }

  return {
    isDemo: () => !hasBackend(),
    getToken, setToken,
    logout() { setToken(""); },

    register: (p) => route("register", p, () => demo.register(p)).then(r => { if (r.token) setToken(r.token); return r; }),
    login:    (p) => route("login", p, () => demo.login(p)).then(r => { if (r.token) setToken(r.token); return r; }),
    me:       ()  => route("me", {}, () => demo.me()),

    saveForm:   (p) => route("saveForm", p, () => demo.saveForm(p)),
    getForms:   ()  => route("getForms", {}, () => demo.getForms()),
    placeOrder: (p) => route("placeOrder", p, () => demo.placeOrder(p)),
    getOrders:  ()  => route("getOrders", {}, () => demo.getOrders()),

    submitReview:       (p) => route("submitReview", p, () => demo.submitReview(p)),
    getApprovedReviews: ()  => route("getApprovedReviews", {}, () => demo.getApprovedReviews()),

    contact: (p) => route("contact", p, () => demo.contact(p)),

    createCheckout:  (p) => route("createCheckout", p, () => { throw new Error("Payments aren't enabled in demo mode."); }),
    confirmCheckout: (p) => route("confirmCheckout", p, () => { throw new Error("Payments aren't enabled in demo mode."); }),

    /* admin */
    adminPendingReviews: ()  => route("adminPendingReviews", {}, () => demo.adminPendingReviews()),
    adminSetReview:      (p) => route("adminSetReview", p, () => demo.adminSetReview(p)),
    adminUsers:          ()  => route("adminUsers", {}, () => demo.adminUsers()),
    adminUpdateUser:     (p) => route("adminUpdateUser", p, () => demo.adminUpdateUser(p)),
    adminDeleteUser:     (p) => route("adminDeleteUser", p, () => demo.adminDeleteUser(p)),
  };
})();
