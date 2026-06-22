/* ============================================================================
   PRECISION ORTHOTICS — ORDER PAGE
   Builds the lab order form (prefilled from the quiz or a saved/reorder form),
   calculates pricing, handles login + checkout, and shows confirmation.
   ============================================================================ */
(function () {
  const C = PO.CFG, esc = PO.esc, money = PO.money, $ = PO.$;
  const params = new URLSearchParams(location.search);
  let quantity = 1;
  let initial = {};
  let reorderFormId = null;

  /* ---- static content ---- */
  $("#how-intro").textContent = C.howItWorks.intro;
  $("#how-steps").innerHTML = C.howItWorks.steps.map((s, i) =>
    `<div class="step-card card reveal d${(i % 4) + 1}"><div class="step-ico"><i class="ti ${esc(s.icon)}"></i></div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join("");
  $("#form-title").textContent = C.orderForm.title;
  $("#lab-address").textContent = C.lab.returnAddress;
  $("#pay-note").textContent = C.stripe.enabled
    ? "You'll be taken to a secure checkout to pay."
    : "Online payment is being set up — your order will be received and we'll follow up about payment.";

  /* ============ decide initial values ============ */
  async function decideInitial() {
    if (sessionStorage.getItem("po_resume_order")) {
      sessionStorage.removeItem("po_resume_order");
      const draft = readDraft();
      if (draft) { initial = draft.form || {}; quantity = draft.qty || 1; return; }
    }
    if (params.get("reorder")) {
      const user = await PO.requireLogin("Sign in to reorder from your saved forms.");
      if (!user) return;
      const forms = await PO_API.getForms();
      const f = forms.find(x => x.id === params.get("reorder"));
      if (f) { initial = f.form; reorderFormId = f.id; flag(`<i class="ti ti-rotate-clockwise"></i> Reordering: <strong>${esc(f.label)}</strong>. Adjust anything if needed.`); return; }
    }
    const quiz = PO.loadQuizAnswers();
    if (quiz && Object.keys(quiz).length) {
      initial = PO.buildPrefillFromQuiz(quiz);
      flag(`<i class="ti ti-sparkles"></i> This form was tailored from your quiz answers. Review it and order — or <a href="quiz.html" style="color:var(--blue-600);font-weight:600;">retake the quiz</a> for a different pair.`);
    } else {
      flag(`<i class="ti ti-info-circle"></i> Tip: <a href="quiz.html" style="color:var(--blue-600);font-weight:600;">take the quick foot quiz</a> and we'll fill this form out for you automatically.`);
    }
  }
  function flag(html) { $("#tailored-flag").className = "tailored-flag"; $("#tailored-flag").innerHTML = html; }

  /* ============ render the form from config ============ */
  function renderForm() {
    const form = $("#order-form");
    form.innerHTML = "";
    C.orderForm.sections.forEach(sec => {
      form.appendChild(PO.el("h3", { class: "sec-title" }, esc(sec.title)));
      sec.fields.forEach(f => form.appendChild(renderField(f)));
    });
    wireConditionalFields();
    form.addEventListener("input", onFormChange);
    form.addEventListener("change", onFormChange);
  }

  function renderField(f) {
    const wrap = PO.el("div", { class: "field", "data-field": f.name });
    const val = initial[f.name];
    const reqStar = f.required ? ' <span class="req">*</span>' : "";

    if (["text", "tel", "email", "date"].includes(f.type)) {
      let v = val || "";
      if (f.autoToday && !v) v = new Date().toISOString().slice(0, 10);
      wrap.innerHTML = `<label class="flabel">${esc(f.label)}${reqStar}</label>
        <input class="input" type="${f.type}" name="${esc(f.name)}" value="${esc(v)}">`;
    } else if (f.type === "textarea") {
      wrap.innerHTML = `<label class="flabel">${esc(f.label)}${reqStar}</label>
        <textarea class="input" name="${esc(f.name)}">${esc(val || "")}</textarea>`;
    } else if (f.type === "select") {
      const opts = `<option value="">— Select —</option>` + f.options.map(o => `<option value="${esc(o)}" ${val === o ? "selected" : ""}>${esc(o)}</option>`).join("");
      wrap.innerHTML = `<label class="flabel">${esc(f.label)}${reqStar}</label><select class="input" name="${esc(f.name)}">${opts}</select>`;
    } else if (f.type === "checkbox") {
      wrap.innerHTML = `<label class="checkrow"><input type="checkbox" name="${esc(f.name)}" ${val ? "checked" : ""}><span>${esc(f.label)}</span></label>`;
    } else if (f.type === "checkgroup") {
      const arr = Array.isArray(val) ? val : (val ? [val] : []);
      const boxes = f.options.map(o =>
        `<label class="checkrow"><input type="checkbox" data-group="${esc(f.name)}" value="${esc(o)}" ${arr.includes(o) ? "checked" : ""}><span>${esc(o)}</span></label>`).join("");
      wrap.innerHTML = `<label class="flabel">${esc(f.label)}${reqStar}</label><div class="checkgrid">${boxes}</div>`;
    }
    return wrap;
  }

  /* show heel-lift mm only when "Heel Lift" is checked */
  function wireConditionalFields() {
    C.orderForm.sections.forEach(sec => sec.fields.forEach(f => {
      if (f.inlineWith) {
        const trigger = document.querySelector(`input[data-group][value="${cssEsc(f.inlineWith)}"]`);
        const fieldWrap = document.querySelector(`[data-field="${cssEsc(f.name)}"]`);
        if (trigger && fieldWrap) {
          const upd = () => fieldWrap.style.display = trigger.checked ? "" : "none";
          upd(); trigger.addEventListener("change", upd);
        }
      }
    }));
  }
  function cssEsc(s) { return String(s).replace(/"/g, '\\"'); }

  /* ============ collect form values ============ */
  function collectForm() {
    const out = {};
    const form = $("#order-form");
    form.querySelectorAll("input, select, textarea").forEach(inp => {
      if (inp.dataset.group) {
        out[inp.dataset.group] = out[inp.dataset.group] || [];
        if (inp.checked) out[inp.dataset.group].push(inp.value);
      } else if (inp.type === "checkbox") {
        out[inp.name] = inp.checked;
      } else if (inp.name) {
        out[inp.name] = inp.value.trim();
      }
    });
    return out;
  }

  function validate(form) {
    const missing = [];
    C.orderForm.sections.forEach(sec => sec.fields.forEach(f => {
      if (!f.required) return;
      const v = form[f.name];
      if (v == null || v === "" || (Array.isArray(v) && v.length === 0)) missing.push(f.label);
    }));
    return missing;
  }

  /* ============ pricing ============ */
  function addonsFromForm(form) { return form.ucbl ? ["ucbl"] : []; }
  function refreshPricing() {
    const form = collectForm();
    const totals = PO.computeTotals(quantity, addonsFromForm(form));
    $("#qty-val").textContent = quantity;
    $("#price-lines").innerHTML = totals.lines.map(l => `<div class="price-line"><span>${esc(l.label)}</span><span>${money(l.amount)}</span></div>`).join("");
    $("#price-total").textContent = money(totals.total);
    return totals;
  }

  function onFormChange() { saveDraft(); refreshPricing(); }

  /* ============ draft persistence ============ */
  function saveDraft() { localStorage.setItem("po_order_draft", JSON.stringify({ form: collectForm(), qty: quantity })); }
  function readDraft() { try { return JSON.parse(localStorage.getItem("po_order_draft")); } catch { return null; } }
  function clearDraft() { localStorage.removeItem("po_order_draft"); }

  /* ============ place order ============ */
  async function placeOrder() {
    const form = collectForm();
    const missing = validate(form);
    if (missing.length) { PO.toast("Please complete: " + missing.join(", "), "error", "Missing info"); return; }

    const btn = $("#place-order");
    const setBusy = (b) => { btn.disabled = b; btn.querySelector("span").textContent = b ? "Working..." : "Place Order"; };

    // must be logged in
    let user = await PO.loadUser();
    if (!user) {
      saveDraft();
      sessionStorage.setItem("po_resume_order", "1");
      sessionStorage.setItem("po_after_login", "order.html");
      PO.toast("Please sign in or create an account to finish your order — your form is saved.", "", "One quick step");
      setTimeout(() => location.href = "account.html", 900);
      return;
    }

    const totals = refreshPricing();
    const label = form.type && (Array.isArray(form.type) ? form.type[0] : form.type) ? `${Array.isArray(form.type) ? form.type.join("/") : form.type} Orthotics` : "Custom Orthotics";
    setBusy(true);

    try {
      if (C.stripe.enabled) {
        // Stripe path: backend creates a Checkout Session and returns a URL
        const { url } = await PO_API.createCheckout({ form, quantity, totals, label, formId: reorderFormId });
        clearDraft();
        location.href = url;  // redirect to Stripe-hosted checkout
        return;
      }
      // No-payment path (works now): record order + email the lab form
      const order = await PO_API.placeOrder({ formId: reorderFormId, form, quantity, totals, label });
      clearDraft();
      showConfirmation(order);
    } catch (e) {
      PO.toast(e.message || "Could not place order.", "error");
      setBusy(false);
    }
  }

  function showConfirmation(order) {
    $("#order-area").classList.add("hidden");
    $("#how").classList.add("hidden");
    $("#conf-id").textContent = order.id || "";
    $("#conf-steps").innerHTML = C.howItWorks.steps.map((s, i) =>
      `<div class="step-card card"><div class="step-ico"><i class="ti ${esc(s.icon)}"></i></div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join("");
    $("#breakin-title").textContent = C.breakIn.title;
    $("#breakin-intro").textContent = C.breakIn.intro;
    $("#breakin-steps").innerHTML = C.breakIn.steps.map(s => `<li>${esc(s)}</li>`).join("");
    $("#breakin-note").textContent = C.breakIn.note;
    $("#confirm-area").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
    PO.toast("Order placed! Check your email for your receipt and instructions.", "success", "Thank you");
  }

  /* ============ payment success return (from Stripe) ============ */
  async function handlePaymentReturn() {
    if (params.get("paid") !== "1") return false;
    const sessionId = params.get("session_id");
    // hide order UI, show a brief processing state in the confirmation area
    $("#order-area").classList.add("hidden");
    $("#how").classList.add("hidden");
    try {
      const user = await PO.loadUser();
      if (sessionId && user) {
        const order = await PO_API.confirmCheckout({ session_id: sessionId });
        clearDraft();
        showConfirmation(order);
      } else {
        showConfirmation({ id: params.get("order") || "" });
      }
    } catch (e) {
      showConfirmation({ id: params.get("order") || "" });
      PO.toast("Payment received. " + (e.message || ""), "success");
    }
    return true;
  }

  /* ============ qty controls ============ */
  $("#qty-minus").addEventListener("click", () => { quantity = Math.max(1, quantity - 1); saveDraft(); refreshPricing(); });
  $("#qty-plus").addEventListener("click", () => { quantity = Math.min(20, quantity + 1); saveDraft(); refreshPricing(); });
  $("#place-order").addEventListener("click", placeOrder);

  /* ============ init ============ */
  (async function init() {
    if (await handlePaymentReturn()) return;
    await decideInitial();
    renderForm();
    refreshPricing();
    PO.initReveal();
  })();
})();
