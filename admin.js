(() => {
  const loginView = document.querySelector("#loginView");
  const dashboardView = document.querySelector("#dashboardView");
  const loginForm = document.querySelector("#loginForm");
  const passcodeInput = document.querySelector("#passcodeInput");
  const loginError = document.querySelector("#loginError");
  const refreshBtn = document.querySelector("#refreshBtn");
  const exportCsvBtn = document.querySelector("#exportCsvBtn");
  const logoutBtn = document.querySelector("#logoutBtn");
  const leadCount = document.querySelector("#leadCount");
  const inquiryList = document.querySelector("#inquiryList");
  const filterBar = document.querySelector("#filterBar");

  const isLocalStaticDev =
    location.protocol === "file:" ||
    ((location.hostname === "127.0.0.1" || location.hostname === "localhost") && location.port !== "3000");
  const isBackendOrigin = !isLocalStaticDev;
  const API_BASE = isLocalStaticDev ? "http://127.0.0.1:3000" : "";
  const FETCH_CREDS = isBackendOrigin ? "same-origin" : "include";

  let csrfToken = "";
  let allInquiries = [];
  let activeFilter = "all";
  let pollTimer = 0;

  async function ensureCsrf(forceRefresh = false) {
    if (csrfToken && !forceRefresh) return csrfToken;
    const res = await fetch(`${API_BASE}/api/csrf-token`, { credentials: FETCH_CREDS, cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      csrfToken = data.csrfToken || "";
    }
    return csrfToken;
  }

  async function fetchWithCsrf(url, options = {}) {
    let token = await ensureCsrf();
    const doFetch = (t) => fetch(`${API_BASE}${url}`, {
      ...options,
      credentials: FETCH_CREDS,
      headers: {
        ...(options.headers || {}),
        "X-CSRF-Token": t
      }
    });
    let res = await doFetch(token);
    if (res.status === 403) {
      token = await ensureCsrf(true);
      res = await doFetch(token);
    }
    return res;
  }

  // Neutralize Excel/Sheets CSV formula injection (=, +, -, @, tab, CR)
  function csvCell(value) {
    const raw = String(value ?? "");
    const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${safe.replace(/"/g, '""')}"`;
  }

  function exportCsv() {
    const headers = ["Reference ID", "Names", "Phone", "Email", "Wedding Month & City", "Event Focus", "Status", "Notes", "Submitted At"];
    const rows = allInquiries.map((i) => [
      csvCell(i.id),
      csvCell(i.names),
      csvCell(i.phone),
      csvCell(i.email),
      csvCell(i.date),
      csvCell(i.collection),
      csvCell(i.status),
      csvCell(i.notes),
      csvCell(i.createdAt)
    ].join(","));
    const csv = [headers.map(csvCell).join(","), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vivaha-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function formatTimestamp(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  }

  function renderInquiries() {
    const filtered = activeFilter === "all"
      ? allInquiries
      : allInquiries.filter((item) => item.status === activeFilter);

    leadCount.textContent = `${filtered.length} ${filtered.length === 1 ? "Inquiry" : "Inquiries"}`;

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = "No wedding inquiries in this view yet.";
      inquiryList.replaceChildren(empty);
      return;
    }

    const cards = filtered.map((item) => {
      const card = document.createElement("article");
      card.className = "card";

      const info = document.createElement("div");

      const top = document.createElement("div");
      top.className = "card-top";
      const ref = document.createElement("span");
      ref.className = "ref";
      ref.textContent = item.id;
      const names = document.createElement("h2");
      names.className = "names";
      names.textContent = item.names;
      top.append(ref, names);

      const meta = document.createElement("p");
      meta.className = "meta";
      const contactParts = [
        item.phone,
        item.email,
        item.date,
        item.collection,
        formatTimestamp(item.createdAt)
      ].filter(Boolean);
      meta.textContent = contactParts.join("  \u00b7  ");

      const notes = document.createElement("p");
      notes.className = "notes";
      notes.textContent = item.notes || "No additional notes provided.";

      const quickLinks = document.createElement("div");
      quickLinks.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;";

      const phoneDigits = String(item.phone || "").replace(/\D/g, "");
      if (phoneDigits.length >= 7) {
        const waBtn = document.createElement("a");
        waBtn.className = "btn";
        waBtn.style.cssText = "height:32px;padding:0 12px;font-size:11px;background:rgba(95,104,79,.35);";
        const replyMsg = `Namaste ${item.names}! Thank you for contacting Vivaha Atelier regarding your ${item.collection} (${item.date}). Your reference ID is ${item.id}. When is a good time for a quick consultation call?`;
        waBtn.href = `https://wa.me/${encodeURIComponent(phoneDigits)}?text=${encodeURIComponent(replyMsg)}`;
        waBtn.target = "_blank";
        waBtn.rel = "noopener noreferrer";
        waBtn.textContent = "Reply on WhatsApp";
        quickLinks.append(waBtn);
      }

      if (item.email) {
        const gmailBtn = document.createElement("a");
        gmailBtn.className = "btn";
        gmailBtn.style.cssText = "height:32px;padding:0 12px;font-size:11px;background:rgba(195,164,123,.2);";
        const su = `Vivaha Atelier — Wedding Consultation (${item.id})`;
        const body = `Namaste ${item.names},\n\nThank you for sharing your wedding plans for ${item.date} (${item.collection}). We have received your inquiry (${item.id}) and would love to schedule a consultation call.\n\nWarm regards,\nVivaha Atelier`;
        gmailBtn.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(item.email)}&su=${encodeURIComponent(su)}&body=${encodeURIComponent(body)}`;
        gmailBtn.target = "_blank";
        gmailBtn.rel = "noopener noreferrer";
        gmailBtn.textContent = "Reply via Gmail";
        quickLinks.append(gmailBtn);
      }

      if (item.notifications) {
        const alertTag = document.createElement("span");
        alertTag.style.cssText = "font-size:11px;color:#c5b79e;align-self:center;margin-left:4px;";
        alertTag.textContent = `Alerts: Gmail (${item.notifications.gmail || "n/a"}) \u00b7 WhatsApp (${item.notifications.whatsapp || "n/a"})`;
        quickLinks.append(alertTag);
      }

      info.append(top, meta, notes, quickLinks);

      const actions = document.createElement("div");
      actions.className = "card-actions";

      const select = document.createElement("select");
      select.setAttribute("aria-label", `Status for ${item.names}`);
      ["new", "contacted", "booked", "archived"].forEach((st) => {
        const opt = document.createElement("option");
        opt.value = st;
        opt.textContent = st.charAt(0).toUpperCase() + st.slice(1);
        if (item.status === st) opt.selected = true;
        select.append(opt);
      });

      select.addEventListener("change", async () => {
        const res = await fetchWithCsrf(`/api/admin/inquiries/${encodeURIComponent(item.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: select.value })
        });
        if (res.ok) {
          item.status = select.value;
          renderInquiries();
        }
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "delete-btn";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", async () => {
        const res = await fetchWithCsrf(`/api/admin/inquiries/${encodeURIComponent(item.id)}`, {
          method: "DELETE"
        });
        if (res.ok) {
          allInquiries = allInquiries.filter((x) => x.id !== item.id);
          renderInquiries();
        }
      });

      actions.append(select, delBtn);
      card.append(info, actions);
      return card;
    });

    inquiryList.replaceChildren(...cards);
  }

  function setLoggedInUi(loggedIn) {
    loginView.hidden = loggedIn;
    dashboardView.hidden = !loggedIn;
    refreshBtn.hidden = !loggedIn;
    exportCsvBtn.hidden = !loggedIn;
    logoutBtn.hidden = !loggedIn;
    if (loggedIn && !pollTimer) {
      pollTimer = window.setInterval(() => {
        if (!document.hidden) loadDashboard();
      }, 15000);
    } else if (!loggedIn && pollTimer) {
      window.clearInterval(pollTimer);
      pollTimer = 0;
    }
  }

  async function loadDashboard() {
    const res = await fetch(`${API_BASE}/api/admin/inquiries`, { credentials: FETCH_CREDS, cache: "no-store" });
    if (!res.ok) {
      setLoggedInUi(false);
      return false;
    }
    const data = await res.json();
    allInquiries = Array.isArray(data.inquiries) ? data.inquiries : [];
    setLoggedInUi(true);
    renderInquiries();
    return true;
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.textContent = "";
    const res = await fetchWithCsrf("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: passcodeInput.value })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      loginError.textContent = data.error || "Sign in failed.";
      return;
    }
    passcodeInput.value = "";
    await loadDashboard();
  });

  refreshBtn.addEventListener("click", loadDashboard);
  exportCsvBtn.addEventListener("click", exportCsv);

  logoutBtn.addEventListener("click", async () => {
    await fetchWithCsrf("/api/admin/logout", { method: "POST" });
    allInquiries = [];
    setLoggedInUi(false);
  });

  filterBar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    [...filterBar.querySelectorAll(".filter-pill")].forEach((p) => {
      p.classList.toggle("active", p === btn);
    });
    renderInquiries();
  });

  ensureCsrf().then(loadDashboard);
})();
