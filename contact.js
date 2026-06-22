/* ============================================================================
   PRECISION ORTHOTICS — CONTACT
   Shows contact cards from config and handles the contact form (emails the
   business + sends the customer a confirmation via the backend).
   ============================================================================ */
(function () {
  const C = PO.CFG, esc = PO.esc, $ = PO.$;
  const c = C.contact;

  $("#contact-cards").innerHTML = `
    <div class="card c-card"><div class="c-ico ic-phone"><i class="ti ti-phone"></i></div><span class="c-label">Telephone</span><span class="c-val">${esc(c.phone)}</span></div>
    <div class="card c-card"><div class="c-ico ic-ig"><i class="ti ti-brand-instagram"></i></div><span class="c-label">Instagram</span><span class="c-val"><a href="${esc(c.instagramUrl)}" target="_blank" rel="noopener">${esc(c.instagram)}</a></span></div>
    <div class="card c-card"><div class="c-ico ic-mail"><i class="ti ti-mail"></i></div><span class="c-label">Email</span><span class="c-val"><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></span></div>
    <div class="card c-card"><div class="c-ico ic-loc"><i class="ti ti-map-pin"></i></div><span class="c-label">Location</span><span class="c-val">${esc(c.location)}</span></div>`;

  $("#contact-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("#ct-name").value.trim();
    const email = $("#ct-email").value.trim();
    const message = $("#ct-msg").value.trim();
    if (!name || !email || !message) { PO.toast("Please fill out all fields.", "error"); return; }
    const btn = e.target.querySelector("button"); btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Sending...';
    try {
      await PO_API.contact({ name, email, message });
      $("#contact-form-card").classList.add("hidden");
      $("#contact-success").classList.remove("hidden");
      PO.toast("Message sent! Check your email for a confirmation.", "success");
    } catch (err) {
      PO.toast(err.message || "Could not send message.", "error");
      btn.disabled = false; btn.innerHTML = '<i class="ti ti-send"></i> Send message';
    }
  });
})();
