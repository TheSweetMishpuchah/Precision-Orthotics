/* ============================================================================
   PRECISION ORTHOTICS — FOOT QUIZ
   Renders config-driven questions, saves answers continuously, and on finish
   builds the tailored order form prefill and sends the user to the order page.
   ============================================================================ */
(function () {
  const C = PO.CFG, esc = PO.esc, $ = PO.$;
  const questions = C.quiz.questions;
  let i = 0;
  let answers = PO.loadQuizAnswers() || {}; // persisted across visits

  $("#quiz-title").textContent = C.quiz.title;
  $("#quiz-subtitle").textContent = C.quiz.subtitle;

  const isAnswered = (q) => {
    if (q.optional) return true;
    const v = answers[q.id];
    if (q.type === "multi") return Array.isArray(v) && v.length > 0;
    if (q.type === "address") return v && v.line1 && v.city && v.state && v.country && v.postal_code;
    return v != null && String(v).trim() !== "";
  };

  function render() {
    const q = questions[i];
    const total = questions.length;
    const pct = Math.round((i / total) * 100);
    $("#prog-fill").style.width = pct + "%";
    $("#prog-text").textContent = `Question ${i + 1} of ${total}`;
    $("#prog-pct").textContent = pct + "%";
    $("#q-text").textContent = q.question;
    $("#q-help").textContent = q.help || "";
    $("#q-help").style.display = q.help ? "" : "none";

    const area = $("#q-area");
    area.innerHTML = "";

    if (q.type === "text" || q.type === "tel" || q.type === "email") {
      const inp = PO.el("input", { class: "input", type: q.type === "text" ? "text" : q.type, placeholder: q.placeholder || "Type your answer..." });
      inp.value = answers[q.id] || "";
      inp.addEventListener("input", () => { answers[q.id] = inp.value.trim(); persist(); updateNav(); });
      area.appendChild(inp);
      setTimeout(() => inp.focus(), 50);

    } else if (q.type === "address") {
      const a = answers[q.id] || {};
      area.innerHTML = `
        <div class="field"><label class="flabel">Address Line 1 <span class="req">*</span></label><input class="input" data-k="line1" value="${esc(a.line1)}"></div>
        <div class="field"><label class="flabel">Address Line 2</label><input class="input" data-k="line2" value="${esc(a.line2)}"></div>
        <div class="form-row">
          <div class="field"><label class="flabel">City <span class="req">*</span></label><input class="input" data-k="city" value="${esc(a.city)}"></div>
          <div class="field"><label class="flabel">State / Province <span class="req">*</span></label><input class="input" data-k="state" value="${esc(a.state)}"></div>
        </div>
        <div class="form-row">
          <div class="field"><label class="flabel">Country <span class="req">*</span></label><input class="input" data-k="country" value="${esc(a.country)}"></div>
          <div class="field"><label class="flabel">Postal / ZIP <span class="req">*</span></label><input class="input" data-k="postal_code" value="${esc(a.postal_code)}"></div>
        </div>`;
      area.querySelectorAll("input").forEach(inp => inp.addEventListener("input", () => {
        const obj = answers[q.id] || {};
        obj[inp.dataset.k] = inp.value.trim();
        answers[q.id] = obj; persist(); updateNav();
      }));

    } else if (q.type === "single") {
      const grid = PO.el("div", { class: "opt-grid" });
      q.options.forEach(o => {
        const sel = answers[q.id] === o.value;
        const btn = PO.el("button", { class: "opt-btn" + (sel ? " sel" : "") });
        btn.innerHTML = `<div class="ob-top"><span>${esc(o.label)}</span>${o.img ? '<span class="ob-view">🔍 View</span>' : ""}</div>${o.fact ? `<div class="ob-fact">${esc(o.fact)}</div>` : ""}`;
        btn.addEventListener("click", () => { answers[q.id] = o.value; persist(); render(); });
        if (o.img) btn.querySelector(".ob-view").addEventListener("click", (e) => { e.stopPropagation(); showImg(o); });
        grid.appendChild(btn);
      });
      area.appendChild(grid);

    } else if (q.type === "multi") {
      if (!Array.isArray(answers[q.id])) answers[q.id] = [];
      q.options.forEach(o => {
        const checked = answers[q.id].includes(o.value);
        const row = PO.el("label", { class: "checkrow" });
        row.innerHTML = `<input type="checkbox" ${checked ? "checked" : ""}><span><strong>${esc(o.label)}</strong></span>`;
        const cb = row.querySelector("input");
        area.appendChild(row);

        // optional extra input (e.g. heel-lift mm) shown only when checked
        let mmWrap = null;
        if (o.extraInput) {
          mmWrap = PO.el("div", { class: "extra-mm field" });
          mmWrap.style.display = checked ? "" : "none";
          mmWrap.innerHTML = `<input class="input" placeholder="${esc(o.extraInput.placeholder || "")}" value="${esc(answers.__heel_lift_value || "")}">`;
          mmWrap.querySelector("input").addEventListener("input", (e) => { answers.__heel_lift_value = e.target.value.trim(); persist(); });
          area.appendChild(mmWrap);
        }

        cb.addEventListener("change", () => {
          if (cb.checked) answers[q.id].push(o.value);
          else answers[q.id] = answers[q.id].filter(v => v !== o.value);
          persist(); updateNav();
          if (mmWrap) mmWrap.style.display = cb.checked ? "" : "none";
        });
      });

    } else if (q.type === "dropdown") {
      const sel = PO.el("select", { class: "input" });
      sel.innerHTML = `<option value="" disabled ${answers[q.id] ? "" : "selected"}>${esc(q.placeholder || "Select...")}</option>` +
        q.options.map(o => `<option value="${esc(o.value)}" ${answers[q.id] === o.value ? "selected" : ""}>${esc(o.label)}</option>`).join("");
      sel.addEventListener("change", () => { answers[q.id] = sel.value; persist(); updateNav(); });
      area.appendChild(sel);
      if (q.addon) {
        const row = PO.el("label", { class: "checkrow", style: "margin-top:14px;" });
        const price = C.pricing.addons[q.addon.priceKey];
        row.innerHTML = `<input type="checkbox" ${answers.__addon_ucbl ? "checked" : ""}><span><strong>${esc(q.addon.label)}</strong> <span class="tag-chip">+${PO.money(price ? price.price : 0)}</span></span>`;
        row.querySelector("input").addEventListener("change", (e) => { answers.__addon_ucbl = e.target.checked; persist(); });
        area.appendChild(row);
      }
    }

    updateNav();
  }

  function updateNav() {
    const q = questions[i];
    $("#btn-back").style.visibility = i === 0 ? "hidden" : "visible";
    $("#btn-skip").style.display = q.optional ? "" : "none";
    const last = i === questions.length - 1;
    $("#btn-next").innerHTML = last ? 'See my order form <i class="ti ti-check"></i>' : 'Next <i class="ti ti-arrow-right"></i>';
    $("#btn-next").disabled = !isAnswered(q);
  }

  function persist() { PO.saveQuizAnswers(answers); }

  function next() {
    if (!isAnswered(questions[i])) return;
    if (i < questions.length - 1) { i++; render(); scrollTop(); }
    else finish();
  }
  function back() { if (i > 0) { i--; render(); scrollTop(); } }
  function scrollTop() { window.scrollTo({ top: 0, behavior: "smooth" }); }

  function finish() {
    persist();
    $("#prog-fill").style.width = "100%";
    PO.toast("Quiz complete! Building your custom order form...", "success");
    // The order page reads saved answers and builds the form.
    setTimeout(() => { location.href = "order.html?from=quiz"; }, 700);
  }

  function showImg(o) {
    $("#img-modal-img").src = o.img;
    $("#img-modal-title").textContent = o.label;
    $("#img-modal-fact").textContent = o.fact || "";
    $("#img-modal").classList.add("open");
  }

  $("#btn-next").addEventListener("click", next);
  $("#btn-back").addEventListener("click", back);
  $("#btn-skip").addEventListener("click", () => { if (answers[questions[i].id] == null) answers[questions[i].id] = ""; next(); });

  render();
})();
