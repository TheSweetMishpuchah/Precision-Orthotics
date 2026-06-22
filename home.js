/* ============================================================================
   PRECISION ORTHOTICS — HOMEPAGE
   Fills the homepage from config and loads approved reviews.
   ============================================================================ */
(function () {
  const C = PO.CFG, esc = PO.esc, money = PO.money, $ = PO.$;

  /* hero */
  $("#hero-headline").textContent = C.home.heroHeadline;
  $("#hero-sub").textContent = C.home.heroSubtext;
  $("#hero-cta-1").textContent = C.home.heroCtaPrimary;
  $("#hero-cta-2").textContent = C.home.heroCtaSecondary;
  $("#hero-badge").innerHTML = `<div class="po-badge"><span>${esc(C.brand.badge)}</span></div>`;

  /* trust strip */
  $("#trust-strip").innerHTML = C.home.trustPoints.map(t =>
    `<div class="trust-pill"><i class="ti ${esc(t.icon)}"></i> ${esc(t.text)}</div>`).join("");

  /* promo */
  $("#promo-title").textContent = C.home.promoTitle;
  $("#promo-text").textContent = C.home.promoText;

  /* how it works */
  $("#how-intro").textContent = C.howItWorks.intro;
  $("#how-steps").innerHTML = C.howItWorks.steps.map((s, i) =>
    `<div class="step-card card reveal d${(i % 4) + 1}">
       <div class="step-ico"><i class="ti ${esc(s.icon)}"></i></div>
       <h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>
     </div>`).join("");

  /* insole type features (from the quiz "type" question) */
  const typeQ = C.quiz.questions.find(q => q.id === "type");
  if (typeQ) {
    $("#feature-grid").innerHTML = typeQ.options.map((o, i) =>
      `<div class="feature-card card reveal d${(i % 4) + 1}">
         ${o.img ? `<img src="${esc(o.img)}" alt="${esc(o.label)}" loading="lazy">` : `<div class="step-ico" style="margin:0 auto 14px;"><i class="ti ti-shoe"></i></div>`}
         <h3>${esc(o.label)}</h3><p>${esc(o.fact || "")}</p>
       </div>`).join("");
  }

  /* about */
  $("#pod-blurb").textContent = '“' + C.podiatrist.blurb + '”';
  $("#pod-name").innerHTML = `${esc(C.podiatrist.name)}<small>${esc(C.podiatrist.title)}</small>`;

  /* pricing */
  $("#price-wrap").innerHTML = `
    <div class="price-card card">
      <span class="badge-soft">Single pair</span>
      <div class="amount">${money(C.pricing.firstPairPrice)}</div>
      <p class="desc">Your first custom pair</p>
      <a href="quiz.html" class="btn btn-ghost btn-block">Get started</a>
    </div>
    <div class="price-card card featured">
      <span class="tag">Best value</span>
      <span class="badge-soft">Add a 2nd pair</span>
      <div class="amount">${money(C.pricing.additionalPairPrice)}<small> / extra pair</small></div>
      <p class="desc">Each additional pair in the same order</p>
      <a href="quiz.html" class="btn btn-primary btn-block">Order &amp; save</a>
    </div>`;

  /* reviews */
  $("#reviews-heading").textContent = C.reviews.heading;
  $("#reviews-sub").textContent = C.reviews.subtext;

  function starRow(n) { return '★'.repeat(n) + '☆'.repeat(5 - n); }
  function renderReviews(list) {
    const grid = $("#review-grid");
    if (!list || !list.length) {
      grid.innerHTML = C.reviews.samples.map(r => reviewCard(r)).join("");
      return;
    }
    grid.innerHTML = list.map(r => reviewCard(r)).join("");
  }
  function reviewCard(r) {
    return `<div class="review-card card reveal">
      <div class="stars">${starRow(r.rating || 5)}</div>
      <p class="review-text">“${esc(r.text)}”</p>
      <div class="review-name">— ${esc(r.name || "Verified customer")}</div>
    </div>`;
  }
  PO_API.getApprovedReviews().then(renderReviews).catch(() => renderReviews(null));

  /* leave a review modal */
  $("#leave-review-btn").addEventListener("click", () => {
    PO.modal(`
      <h3>Leave a review</h3>
      <p style="color:var(--muted);margin-bottom:18px;">Your review will appear after it's approved by our team.</p>
      <div class="field"><label class="flabel">Your name</label><input class="input" id="rv-name" placeholder="First name, last initial"></div>
      <div class="field"><label class="flabel">Rating</label>
        <select class="input" id="rv-rating">
          <option value="5">★★★★★ (5)</option><option value="4">★★★★☆ (4)</option>
          <option value="3">★★★☆☆ (3)</option><option value="2">★★☆☆☆ (2)</option><option value="1">★☆☆☆☆ (1)</option>
        </select></div>
      <div class="field"><label class="flabel">Your review</label><textarea class="input" id="rv-text" placeholder="Tell others about your experience..."></textarea></div>
      <button class="btn btn-primary btn-block" id="rv-submit">Submit review</button>
    `);
    $("#rv-submit").addEventListener("click", async () => {
      const name = $("#rv-name").value.trim();
      const text = $("#rv-text").value.trim();
      const rating = parseInt($("#rv-rating").value, 10);
      if (!name || !text) { PO.toast("Please add your name and review.", "error"); return; }
      const btn = $("#rv-submit"); btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Sending...';
      try {
        await PO_API.submitReview({ name, rating, text });
        PO.closeModal();
        PO.toast("Thank you! Your review was submitted for approval.", "success", "Review received");
      } catch (e) { PO.toast(e.message, "error"); btn.disabled = false; btn.textContent = "Submit review"; }
    });
  });

  PO.initReveal();
})();
