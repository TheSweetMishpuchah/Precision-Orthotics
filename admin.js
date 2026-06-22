/* ============================================================================
   PRECISION ORTHOTICS — ADMIN PANEL
   Review moderation + account management. Admin-only.
   ============================================================================ */
(function () {
  const C = PO.CFG, esc = PO.esc, $ = PO.$;

  async function gate() {
    const user = await PO.loadUser();
    if (!user) { sessionStorage.setItem("po_after_login", "admin.html"); location.href = "account.html"; return; }
    if (user.role !== "admin") {
      $("#admin-gate").innerHTML = `<div style="font-size:2.4rem;color:var(--muted);"><i class="ti ti-lock"></i></div>
        <h3 style="margin:10px 0;">Admin access only</h3>
        <p style="color:var(--muted);">This area is restricted. If you're the site owner, sign in with your admin account.</p>
        <a href="index.html" class="btn btn-ghost" style="margin-top:14px;">Back home</a>`;
      return;
    }
    $("#admin-gate").classList.add("hidden");
    $("#admin-panel").classList.remove("hidden");
    loadReviews();
    loadAccounts();
  }

  /* tabs */
  document.querySelectorAll(".admin-tabs button").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".admin-tabs button").forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    $("#tab-reviews").classList.toggle("hidden", b.dataset.tab !== "reviews");
    $("#tab-accounts").classList.toggle("hidden", b.dataset.tab !== "accounts");
  }));

  /* reviews */
  async function loadReviews() {
    let reviews = [];
    try { reviews = await PO_API.adminPendingReviews(); } catch (e) { PO.toast(e.message, "error"); }
    const pending = reviews.filter(r => r.status === "pending").length;
    $("#rev-count").textContent = pending ? `(${pending})` : "";
    const wrap = $("#reviews-admin");
    if (!reviews.length) { wrap.innerHTML = `<p style="color:var(--muted);">No reviews yet.</p>`; return; }
    wrap.innerHTML = reviews.map(r => `
      <div class="adm-row" data-id="${esc(r.id)}">
        <div class="ar-top">
          <div><strong>${esc(r.name || "Anonymous")}</strong> <span class="stars">${"★".repeat(r.rating || 5)}</span></div>
          <span class="pill pill-${esc(r.status)}">${esc(r.status)}</span>
        </div>
        <p style="color:var(--muted);margin-top:8px;">“${esc(r.text)}”</p>
        <div class="adm-actions">
          ${r.status !== "approved" ? `<button class="btn btn-success btn-sm" data-act="approve"><i class="ti ti-check"></i> Approve & publish</button>` : ""}
          ${r.status !== "rejected" ? `<button class="btn btn-danger btn-sm" data-act="reject"><i class="ti ti-trash"></i> Discard</button>` : ""}
        </div>
      </div>`).join("");
    wrap.querySelectorAll(".adm-row").forEach(row => {
      const id = row.dataset.id;
      row.querySelectorAll("[data-act]").forEach(btn => btn.addEventListener("click", async () => {
        const status = btn.dataset.act === "approve" ? "approved" : "rejected";
        btn.disabled = true;
        try { await PO_API.adminSetReview({ id, status }); PO.toast(`Review ${status}.`, "success"); loadReviews(); }
        catch (e) { PO.toast(e.message, "error"); btn.disabled = false; }
      }));
    });
  }

  /* accounts */
  async function loadAccounts() {
    let users = [];
    try { users = await PO_API.adminUsers(); } catch (e) { PO.toast(e.message, "error"); }
    const me = PO.getUser();
    const wrap = $("#accounts-admin");
    if (!users.length) { wrap.innerHTML = `<p style="color:var(--muted);">No accounts found.</p>`; return; }
    wrap.innerHTML = users.map(u => `
      <div class="adm-row" data-id="${esc(u.id)}">
        <div class="ar-top">
          <div><strong>${esc(u.name || "—")}</strong><br><span style="color:var(--muted);font-size:.9rem;">${esc(u.email)}</span></div>
          <span class="pill pill-${esc(u.role)}">${esc(u.role)}</span>
        </div>
        <div class="adm-actions">
          <button class="btn btn-ghost btn-sm" data-act="role">${u.role === "admin" ? "Make customer" : "Make admin"}</button>
          <button class="btn btn-ghost btn-sm" data-act="reset"><i class="ti ti-key"></i> Reset password</button>
          ${me && me.id !== u.id ? `<button class="btn btn-danger btn-sm" data-act="delete"><i class="ti ti-trash"></i> Delete</button>` : `<span style="color:var(--muted);font-size:.82rem;align-self:center;">(your account)</span>`}
        </div>
      </div>`).join("");
    wrap.querySelectorAll(".adm-row").forEach(row => {
      const id = row.dataset.id;
      const u = users.find(x => x.id === id);
      row.querySelector('[data-act="role"]').addEventListener("click", async () => {
        try { await PO_API.adminUpdateUser({ id, role: u.role === "admin" ? "customer" : "admin" }); PO.toast("Role updated.", "success"); loadAccounts(); }
        catch (e) { PO.toast(e.message, "error"); }
      });
      row.querySelector('[data-act="reset"]').addEventListener("click", () => {
        PO.modal(`<h3>Reset password</h3><p style="color:var(--muted);margin-bottom:16px;">Set a new temporary password for <strong>${esc(u.email)}</strong>. Share it with the customer so they can sign in.</p>
          <div class="field"><input class="input" id="newpass" placeholder="New password (min 6 chars)"></div>
          <button class="btn btn-primary btn-block" id="dopass">Set password</button>`);
        $("#dopass").addEventListener("click", async () => {
          const np = $("#newpass").value.trim();
          if (np.length < 6) { PO.toast("Password must be at least 6 characters.", "error"); return; }
          try { await PO_API.adminUpdateUser({ id, resetPassword: np }); PO.closeModal(); PO.toast("Password reset.", "success"); }
          catch (e) { PO.toast(e.message, "error"); }
        });
      });
      const del = row.querySelector('[data-act="delete"]');
      if (del) del.addEventListener("click", async () => {
        if (!confirm(`Delete the account for ${u.email}? This cannot be undone.`)) return;
        try { await PO_API.adminDeleteUser({ id }); PO.toast("Account deleted.", "success"); loadAccounts(); }
        catch (e) { PO.toast(e.message, "error"); }
      });
    });
  }

  gate();
})();
