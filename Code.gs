/* ============================================================================
   PRECISION ORTHOTICS — BACKEND  (Google Apps Script)
   ----------------------------------------------------------------------------
   This is the "engine room" for the website. It stores accounts, orders,
   saved forms, and reviews in a Google Sheet, and sends all emails.

   ⚡ QUICK SETUP (one time):
     1. Go to https://script.google.com  → New Project. Paste this file in.
     2. Edit the CONFIG block below (your email + your website URL).
     3. Run the function  setup()  once (grant permissions when asked).
        → This creates the spreadsheet "database" and your admin account.
     4. Deploy → New deployment → type "Web app":
           Execute as: Me
           Who has access: Anyone
        → Copy the Web app URL (ends in /exec).
     5. Paste that URL into the website's  assets/js/config.js  →  backend.url
     6. (Payments) When ready, put your Stripe SECRET key in Script Properties
        (Project Settings → Script Properties) as  STRIPE_SECRET_KEY,
        and set stripe.enabled = true in the website config.

   Re-deploy (Manage deployments → edit → new version) whenever you change this.
   ============================================================================ */

var CONFIG = {
  BUSINESS_EMAIL: "your-official-email@example.com",   // ⚠️ where orders + contact messages are sent
  SITE_URL:       "https://YOURUSERNAME.github.io/Precision-Orthotics", // ⚠️ your live website URL (no trailing slash)
  BRAND:          "Precision Orthotics",
  ADMIN_EMAIL:    "your-official-email@example.com",   // ⚠️ the email that becomes the admin account
  ADMIN_PASSWORD: "change-me-now",                      // ⚠️ set a strong password, then sign in and you can change it

  LAB_RETURN_ADDRESS: "Precision Orthotics Lab — address provided on your pre-paid shipping label", // ⚠️ placeholder

  // The 5 steps emailed to customers (keep in sync with the website if you like):
  HOW_IT_WORKS: [
    "Place your order — you've done this part!",
    "Receive your impression kit — a box with memory foam, your order form, and a PRE-PAID return label. Keep the order form; it must go back in the box.",
    "Make your foot impressions — stand with a straight leg and step firmly into the foam, LEFT foot in the left side and RIGHT foot in the right side.",
    "Ship it back — put the order form back in the box, seal it, and send it using the pre-paid label included in your kit.",
    "We craft & deliver — our lab makes your custom orthotics and ships them directly to you."
  ],

  // Break-in instructions emailed with every order:
  BREAK_IN: [
    "Day 1: Wear your orthotics for 1 hour.",
    "Day 2: Wear them for 2 hours.",
    "From there: gradually increase your wear time each day until your feet feel comfortable moving around in them all day."
  ],
  BREAK_IN_NOTE: "You will not feel the full benefits immediately — consistent, gradual break-in is the key to long-term comfort and relief.",

  // The official lab form fields, in order, for the emailed/printable form.
  // label = what prints, key = matches the website form field names.
  FORM_FIELDS: [
    { section: "Patient Information" },
    { label: "Patient Name", key: "patient_name" },
    { label: "Date", key: "date" },
    { label: "Shoe Size", key: "shoe_size" },
    { label: "Phone Number", key: "phone_number" },
    { label: "Email", key: "email" },
    { section: "Shipping Address" },
    { label: "Address Line 1", key: "address_line1" },
    { label: "Address Line 2", key: "address_line2" },
    { label: "City", key: "city" },
    { label: "State/Province", key: "state" },
    { label: "Country", key: "country" },
    { label: "Postal/ZIP Code", key: "postal_code" },
    { section: "Specifications" },
    { label: "Type", key: "type" },
    { label: "Modifications", key: "modifications" },
    { label: "Heel Lift (mm)", key: "heel_lift_value" },
    { label: "Top Cover", key: "top_cover" },
    { label: "UCBL Orthotic Plastazote under top cover", key: "ucbl" },
    { label: "Bottom Cover", key: "bottom_cover" },
    { label: "Additional Instructions", key: "additional_instructions" }
  ]
};

var SHEETS = {
  Customers: ["id", "name", "email", "salt", "hash", "role", "created"],
  Sessions:  ["token", "userId", "expires"],
  Forms:     ["id", "userId", "label", "formJson", "pricingJson", "created"],
  Orders:    ["id", "userId", "formId", "label", "formJson", "totalsJson", "quantity", "status", "sessionId", "created"],
  Reviews:   ["id", "name", "rating", "text", "status", "created"],
  Contacts:  ["id", "name", "email", "message", "created"]
};

/* ============================ HTTP ENTRY POINTS ============================ */

function doGet(e) {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, service: CONFIG.BRAND, time: new Date().toISOString() })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    var action = body.action;
    var token = body.token || "";
    var p = body.payload || {};
    var result = route(action, token, p);
    return json({ ok: true, result: result });
  } catch (err) {
    return json({ ok: false, error: (err && err.message) ? err.message : String(err) });
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ================================ ROUTER ================================== */

function route(action, token, p) {
  switch (action) {
    // auth
    case "register": return register(p);
    case "login":    return login(p);
    case "me":       return me(token);
    // forms
    case "saveForm": return saveForm(token, p);
    case "getForms": return getForms(token);
    // orders
    case "placeOrder": return placeOrder(token, p);
    case "getOrders":  return getOrders(token);
    // reviews
    case "submitReview":       return submitReview(p);
    case "getApprovedReviews": return getApprovedReviews();
    // contact
    case "contact": return contact(p);
    // payments
    case "createCheckout":  return createCheckout(token, p);
    case "confirmCheckout": return confirmCheckout(token, p);
    // admin
    case "adminPendingReviews": return adminPendingReviews(token);
    case "adminSetReview":      return adminSetReview(token, p);
    case "adminUsers":          return adminUsers(token);
    case "adminUpdateUser":     return adminUpdateUser(token, p);
    case "adminDeleteUser":     return adminDeleteUser(token, p);
    default: throw new Error("Unknown action: " + action);
  }
}

/* ============================ SHEET HELPERS =============================== */

function db() {
  var id = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
  if (!id) throw new Error("Backend not set up yet — run setup() once.");
  return SpreadsheetApp.openById(id);
}
function sheet(name) { return db().getSheetByName(name); }

function rows(name) {
  var sh = sheet(name);
  var values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  var headers = values[0];
  var out = [];
  for (var i = 1; i < values.length; i++) {
    var obj = {}; for (var c = 0; c < headers.length; c++) obj[headers[c]] = values[i][c];
    obj.__row = i + 1; out.push(obj);
  }
  return out;
}
function appendRow(name, obj) {
  var sh = sheet(name);
  var headers = SHEETS[name];
  sh.appendRow(headers.map(function (h) { return obj[h] != null ? obj[h] : ""; }));
}
function updateRow(name, rowIndex, obj) {
  var sh = sheet(name);
  var headers = SHEETS[name];
  var range = sh.getRange(rowIndex, 1, 1, headers.length);
  var cur = range.getValues()[0];
  headers.forEach(function (h, i) { if (obj[h] != null) cur[i] = obj[h]; });
  range.setValues([cur]);
}
function deleteRow(name, rowIndex) { sheet(name).deleteRow(rowIndex); }
function uid(prefix) { return (prefix || "id_") + Utilities.getUuid().replace(/-/g, "").slice(0, 16); }

/* ================================ AUTH ==================================== */

function hashPassword(password, salt) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password + ":" + salt, Utilities.Charset.UTF_8);
  return raw.map(function (b) { return ("0" + (b & 0xff).toString(16)).slice(-2); }).join("");
}

function publicUser(u) { return { id: u.id, name: u.name, email: u.email, role: u.role, created: u.created }; }

function findUserByEmail(email) {
  email = String(email || "").toLowerCase().trim();
  var list = rows("Customers");
  for (var i = 0; i < list.length; i++) if (String(list[i].email).toLowerCase() === email) return list[i];
  return null;
}
function findUserById(id) {
  var list = rows("Customers");
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}

function register(p) {
  var email = String(p.email || "").toLowerCase().trim();
  if (!email || !p.password) throw new Error("Email and password are required.");
  if (p.password.length < 6) throw new Error("Password must be at least 6 characters.");
  if (findUserByEmail(email)) throw new Error("An account with this email already exists.");
  var salt = Utilities.getUuid();
  var user = { id: uid("usr_"), name: p.name || "", email: email, salt: salt, hash: hashPassword(p.password, salt), role: "customer", created: Date.now() };
  appendRow("Customers", user);
  var token = newSession(user.id);
  return { token: token, user: publicUser(user) };
}

function login(p) {
  var user = findUserByEmail(p.email);
  if (!user || user.hash !== hashPassword(p.password || "", user.salt)) throw new Error("Incorrect email or password.");
  var token = newSession(user.id);
  return { token: token, user: publicUser(user) };
}

function newSession(userId) {
  var token = Utilities.getUuid();
  var expires = Date.now() + 1000 * 60 * 60 * 24 * 30; // 30 days
  appendRow("Sessions", { token: token, userId: userId, expires: expires });
  return token;
}
function userFromToken(token) {
  if (!token) return null;
  var sessions = rows("Sessions");
  for (var i = 0; i < sessions.length; i++) {
    if (sessions[i].token === token) {
      if (Number(sessions[i].expires) < Date.now()) return null;
      return findUserById(sessions[i].userId);
    }
  }
  return null;
}
function requireUser(token) { var u = userFromToken(token); if (!u) throw new Error("Please sign in."); return u; }
function requireAdmin(token) { var u = requireUser(token); if (u.role !== "admin") throw new Error("Admin access required."); return u; }

function me(token) { var u = userFromToken(token); return u ? publicUser(u) : null; }

/* ================================ FORMS =================================== */

function saveForm(token, p) {
  var u = requireUser(token);
  var rec = { id: uid("frm_"), userId: u.id, label: p.label || "My Orthotics",
              formJson: JSON.stringify(p.form || {}), pricingJson: JSON.stringify(p.pricingSnapshot || {}), created: Date.now() };
  appendRow("Forms", rec);
  return { id: rec.id, userId: u.id, label: rec.label, form: p.form, pricingSnapshot: p.pricingSnapshot, created: rec.created };
}
function getForms(token) {
  var u = requireUser(token);
  return rows("Forms").filter(function (f) { return f.userId === u.id; })
    .map(function (f) { return { id: f.id, label: f.label, form: safeParse(f.formJson), pricingSnapshot: safeParse(f.pricingJson), created: Number(f.created) }; })
    .sort(function (a, b) { return b.created - a.created; });
}
function safeParse(s) { try { return JSON.parse(s); } catch (e) { return {}; } }

/* ================================ ORDERS ================================== */

function placeOrder(token, p) {
  var u = requireUser(token);
  var order = {
    id: "PO-" + String(Date.now()).slice(-7),
    userId: u.id, formId: p.formId || "",
    label: p.label || "Custom Orthotics",
    formJson: JSON.stringify(p.form || {}),
    totalsJson: JSON.stringify(p.totals || {}),
    quantity: p.quantity || 1,
    status: "received",
    sessionId: "",
    created: Date.now()
  };
  appendRow("Orders", order);
  // save a reusable form template if this wasn't a reorder
  if (!p.formId) saveForm(token, { label: order.label, form: p.form, pricingSnapshot: p.totals });
  // emails
  emailOrderToBusiness(order, p.form, u);
  emailReceiptToCustomer(order, p.form, u);
  return orderToClient(order, p.form, p.totals);
}

function getOrders(token) {
  var u = requireUser(token);
  return rows("Orders").filter(function (o) { return o.userId === u.id; })
    .map(function (o) { return orderToClient(o, safeParse(o.formJson), safeParse(o.totalsJson)); })
    .sort(function (a, b) { return b.created - a.created; });
}
function orderToClient(o, form, totals) {
  return { id: o.id, formId: o.formId || null, label: o.label, form: form, totals: totals,
           quantity: Number(o.quantity) || 1, status: o.status, created: Number(o.created) };
}

/* ================================ REVIEWS ================================= */

function submitReview(p) {
  if (!p.name || !p.text) throw new Error("Name and review text are required.");
  var r = { id: uid("rev_"), name: p.name, rating: p.rating || 5, text: p.text, status: "pending", created: Date.now() };
  appendRow("Reviews", r);
  try {
    MailApp.sendEmail({ to: CONFIG.BUSINESS_EMAIL, subject: "New review awaiting approval — " + CONFIG.BRAND,
      htmlBody: "<p>A new review was submitted and is awaiting your approval in the admin panel.</p>" +
                "<p><strong>" + esc(p.name) + "</strong> rated " + (p.rating || 5) + "/5</p><blockquote>" + esc(p.text) + "</blockquote>" });
  } catch (e) {}
  return { id: r.id, status: "pending" };
}
function getApprovedReviews() {
  return rows("Reviews").filter(function (r) { return r.status === "approved"; })
    .map(function (r) { return { id: r.id, name: r.name, rating: Number(r.rating) || 5, text: r.text, created: Number(r.created) }; })
    .sort(function (a, b) { return b.created - a.created; });
}

/* ================================ CONTACT ================================= */

function contact(p) {
  if (!p.name || !p.email || !p.message) throw new Error("All fields are required.");
  appendRow("Contacts", { id: uid("msg_"), name: p.name, email: p.email, message: p.message, created: Date.now() });
  // notify business
  try {
    MailApp.sendEmail({ to: CONFIG.BUSINESS_EMAIL, replyTo: p.email,
      subject: "New contact message — " + CONFIG.BRAND,
      htmlBody: "<p><strong>From:</strong> " + esc(p.name) + " (" + esc(p.email) + ")</p><p>" + esc(p.message).replace(/\n/g, "<br>") + "</p>" });
  } catch (e) {}
  // confirmation to customer
  try {
    MailApp.sendEmail({ to: p.email, subject: "We received your message — " + CONFIG.BRAND,
      htmlBody: emailShell("Thanks for reaching out, " + esc(p.name) + "!",
        "<p>We've received your message and will get back to you as soon as possible.</p>" +
        "<p style='color:#5a6a78'><strong>Your message:</strong><br>" + esc(p.message).replace(/\n/g, "<br>") + "</p>") });
  } catch (e) {}
  return { ok: true };
}

/* ================================ STRIPE ==================================
   Uses Stripe Checkout (hosted page) — the safest, simplest method.
   No card details ever touch your site. After payment, the customer is sent
   back to the order page, which calls confirmCheckout to verify and finalize.
   ========================================================================== */

function stripeKey() {
  var k = PropertiesService.getScriptProperties().getProperty("STRIPE_SECRET_KEY");
  if (!k) throw new Error("Stripe is not configured. Add STRIPE_SECRET_KEY in Script Properties.");
  return k;
}

function createCheckout(token, p) {
  var u = requireUser(token);
  var totals = p.totals || {};
  var amountCents = Math.round(Number(totals.total || 0) * 100);
  if (amountCents <= 0) throw new Error("Invalid order total.");

  // create a pending order first so we can finalize it after payment
  var order = {
    id: "PO-" + String(Date.now()).slice(-7),
    userId: u.id, formId: p.formId || "", label: p.label || "Custom Orthotics",
    formJson: JSON.stringify(p.form || {}), totalsJson: JSON.stringify(totals),
    quantity: p.quantity || 1, status: "pending", sessionId: "", created: Date.now()
  };
  appendRow("Orders", order);

  var payload = {
    "mode": "payment",
    "success_url": CONFIG.SITE_URL + "/order.html?paid=1&session_id={CHECKOUT_SESSION_ID}",
    "cancel_url": CONFIG.SITE_URL + "/order.html",
    "client_reference_id": order.id,
    "metadata[orderId]": order.id,
    "payment_method_types[0]": "card",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(amountCents),
    "line_items[0][price_data][product_data][name]": CONFIG.BRAND + " — " + order.label + " (" + order.quantity + " pair)"
  };
  var res = UrlFetchApp.fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "post",
    headers: { Authorization: "Bearer " + stripeKey() },
    payload: payload, muteHttpExceptions: true
  });
  var data = JSON.parse(res.getContentText());
  if (data.error) throw new Error("Stripe: " + data.error.message);

  // record the session id on the order
  var orow = findOrderById(order.id);
  if (orow) updateRow("Orders", orow.__row, { sessionId: data.id });
  return { url: data.url, orderId: order.id };
}

function confirmCheckout(token, p) {
  var u = requireUser(token);
  if (!p.session_id) throw new Error("Missing session.");
  var res = UrlFetchApp.fetch("https://api.stripe.com/v1/checkout/sessions/" + encodeURIComponent(p.session_id), {
    method: "get", headers: { Authorization: "Bearer " + stripeKey() }, muteHttpExceptions: true
  });
  var session = JSON.parse(res.getContentText());
  if (session.error) throw new Error("Stripe: " + session.error.message);

  var orderId = session.metadata ? session.metadata.orderId : (session.client_reference_id || "");
  var orow = findOrderById(orderId);
  if (!orow) throw new Error("Order not found.");
  var form = safeParse(orow.formJson), totals = safeParse(orow.totalsJson);

  if (session.payment_status === "paid" && orow.status !== "paid") {
    updateRow("Orders", orow.__row, { status: "paid" });
    orow.status = "paid";
    if (!orow.formId) saveForm(token, { label: orow.label, form: form, pricingSnapshot: totals });
    emailOrderToBusiness(orow, form, u);
    emailReceiptToCustomer(orow, form, u);
  }
  return orderToClient(orow, form, totals);
}

function findOrderById(id) {
  var list = rows("Orders");
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}

/* ================================ ADMIN =================================== */

function adminPendingReviews(token) {
  requireAdmin(token);
  return rows("Reviews").map(function (r) { return { id: r.id, name: r.name, rating: Number(r.rating) || 5, text: r.text, status: r.status, created: Number(r.created) }; })
    .sort(function (a, b) { return b.created - a.created; });
}
function adminSetReview(token, p) {
  requireAdmin(token);
  var list = rows("Reviews");
  for (var i = 0; i < list.length; i++) if (list[i].id === p.id) { updateRow("Reviews", list[i].__row, { status: p.status }); return { id: p.id, status: p.status }; }
  throw new Error("Review not found.");
}
function adminUsers(token) {
  requireAdmin(token);
  return rows("Customers").map(publicUser);
}
function adminUpdateUser(token, p) {
  requireAdmin(token);
  var list = rows("Customers");
  for (var i = 0; i < list.length; i++) if (list[i].id === p.id) {
    var patch = {};
    if (p.role) patch.role = p.role;
    if (p.name) patch.name = p.name;
    if (p.resetPassword) { var salt = Utilities.getUuid(); patch.salt = salt; patch.hash = hashPassword(p.resetPassword, salt); }
    updateRow("Customers", list[i].__row, patch);
    return publicUser(Object.assign(list[i], patch));
  }
  throw new Error("User not found.");
}
function adminDeleteUser(token, p) {
  var admin = requireAdmin(token);
  if (admin.id === p.id) throw new Error("You cannot delete your own admin account.");
  var list = rows("Customers");
  for (var i = 0; i < list.length; i++) if (list[i].id === p.id) { deleteRow("Customers", list[i].__row); return { ok: true }; }
  throw new Error("User not found.");
}

/* ================================ EMAILS ================================== */

function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m]; }); }

function emailShell(title, innerHtml) {
  return '<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e4edf3;border-radius:14px;overflow:hidden">' +
    '<div style="background:#0f3b57;color:#fff;padding:22px 26px"><h2 style="margin:0;font-size:20px">' + esc(CONFIG.BRAND) + '</h2></div>' +
    '<div style="padding:26px"><h3 style="color:#0f3b57;margin-top:0">' + title + '</h3>' + innerHtml + '</div>' +
    '<div style="background:#f4fbfe;padding:16px 26px;color:#5a6a78;font-size:12px">We accept FSA, HSA, Credit &amp; Debit cards · ' + esc(CONFIG.BRAND) + '</div></div>';
}

function renderFormTableHtml(form) {
  var html = '<table style="width:100%;border-collapse:collapse;font-size:14px">';
  CONFIG.FORM_FIELDS.forEach(function (f) {
    if (f.section) { html += '<tr><td colspan="2" style="background:#e2f4fb;color:#0f3b57;font-weight:bold;padding:8px 10px;border:1px solid #d0e6f0">' + esc(f.section) + '</td></tr>'; return; }
    var v = form ? form[f.key] : "";
    if (Array.isArray(v)) v = v.join(", ");
    if (v === true) v = "✓ Yes"; if (v === false || v == null) v = "";
    html += '<tr><td style="padding:8px 10px;border:1px solid #e4edf3;color:#5a6a78;width:42%">' + esc(f.label) + '</td>' +
            '<td style="padding:8px 10px;border:1px solid #e4edf3;color:#1e2d3a"><strong>' + esc(v) + '</strong></td></tr>';
  });
  html += '</table>';
  return html;
}

function emailOrderToBusiness(order, form, user) {
  var formHtml = renderFormTableHtml(form);
  var totals = safeParse(order.totalsJson);
  var body = emailShell("New order " + esc(order.id),
    "<p><strong>Customer account:</strong> " + esc(user.email) + "</p>" +
    "<p><strong>Quantity:</strong> " + esc(order.quantity) + " pair(s) &nbsp; <strong>Total:</strong> $" + Number(totals.total || 0).toFixed(2) +
    " &nbsp; <strong>Status:</strong> " + esc(order.status) + "</p>" +
    "<p>Print the completed lab order form below, then ship the impression kit + this form to the customer.</p>" +
    formHtml);
  var options = { htmlBody: body };
  // attach a printable PDF of the form
  try {
    var pdf = Utilities.newBlob(
      '<html><body style="font-family:Arial">' + '<h2>' + esc(CONFIG.BRAND) + ' — Order ' + esc(order.id) + '</h2>' + formHtml + '</body></html>',
      "text/html", "Order_" + order.id + ".html").getAs("application/pdf").setName("Order_" + order.id + ".pdf");
    options.attachments = [pdf];
  } catch (e) {}
  MailApp.sendEmail(CONFIG.BUSINESS_EMAIL, "New order " + order.id + " — " + CONFIG.BRAND, "New order received.", options);
}

function emailReceiptToCustomer(order, form, user) {
  var to = (form && form.email) ? form.email : user.email;
  if (!to) return;
  var totals = safeParse(order.totalsJson);
  var steps = "<ol style='color:#3d4b57;line-height:1.7'>" + CONFIG.HOW_IT_WORKS.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>";
  var breakin = "<ul style='color:#3d4b57;line-height:1.7'>" + CONFIG.BREAK_IN.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>";
  var body = emailShell("Thank you for your order, " + esc(user.name || "") + "!",
    "<p>Your order <strong>" + esc(order.id) + "</strong> is confirmed.</p>" +
    "<p><strong>" + esc(order.quantity) + " pair(s)</strong> · Total <strong>$" + Number(totals.total || 0).toFixed(2) + "</strong></p>" +
    "<h4 style='color:#0f3b57'>How it works</h4>" + steps +
    "<h4 style='color:#0f3b57'>Breaking in your new orthotics</h4>" + breakin +
    "<p style='color:#5a6a78;font-style:italic'>" + esc(CONFIG.BREAK_IN_NOTE) + "</p>" +
    "<p style='color:#5a6a78;font-size:13px'><strong>Return address (in case you need it):</strong> " + esc(CONFIG.LAB_RETURN_ADDRESS) + "</p>");
  MailApp.sendEmail({ to: to, subject: "Your " + CONFIG.BRAND + " order " + order.id + " — receipt & instructions", htmlBody: body });
}

/* ================================ SETUP =================================== */
/* Run this ONCE from the Apps Script editor to create everything. */
function setup() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty("SHEET_ID");
  var ss;
  if (id) { ss = SpreadsheetApp.openById(id); }
  else { ss = SpreadsheetApp.create(CONFIG.BRAND + " — Database"); props.setProperty("SHEET_ID", ss.getId()); }

  Object.keys(SHEETS).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    sh.clear();
    sh.getRange(1, 1, 1, SHEETS[name].length).setValues([SHEETS[name]]).setFontWeight("bold");
  });
  var def = ss.getSheetByName("Sheet1"); if (def) ss.deleteSheet(def);

  // create admin account
  if (!findUserByEmail(CONFIG.ADMIN_EMAIL)) {
    var salt = Utilities.getUuid();
    appendRow("Customers", { id: uid("usr_"), name: "Site Admin", email: CONFIG.ADMIN_EMAIL.toLowerCase(),
      salt: salt, hash: hashPassword(CONFIG.ADMIN_PASSWORD, salt), role: "admin", created: Date.now() });
  }
  Logger.log("Setup complete. Spreadsheet: " + ss.getUrl());
  return ss.getUrl();
}
