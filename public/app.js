const $ = (selector, root = document) => root.querySelector(selector);
const view = $("#view");
const state = { page: "home", user: null, category: "", query: "", platform: "smartphone", flow: null, flowStep: null, authMode: "login", themeMode: localStorage.getItem("techora-theme") || "auto" };
const platforms = [
  { id: "smartphone", label: "Smartphone allgemein", available: true, description: "Hilfe, die für viele Smartphones gilt", icon: "📱" },
  { id: "android", label: "Android", available: true, description: "Anleitungen speziell für Android", icon: "🤖" },
  { id: "general", label: "Allgemeine Technik", available: true, description: "WLAN, Router und technische Grundlagen", icon: "🌐" },
  { id: "windows", label: "Windows", available: false, description: "PC-Hilfe folgt später", icon: "💻" }
];
const categories = [
  { name: "WLAN & Internet", icon: "⌁", desc: "Verbindung, Router und mobile Daten" },
  { name: "Bluetooth", icon: "ᛒ", desc: "Kopfhörer und andere Geräte verbinden" },
  { name: "Akku & Energie", icon: "ϟ", desc: "Laufzeit und Energieverbrauch" },
  { name: "Leistung", icon: "◈", desc: "Wenn dein Smartphone langsam ist" },
  { name: "Sicherheit", icon: "⬡", desc: "Datenschutz und Geräteschutz" },
  { name: "Apps & Handy", icon: "▦", desc: "Apps, Einstellungen und Funktionen" }
];
const pageNames = { home: "Startseite", articles: "Anleitungen", assistant: "Problemlöser", submit: "Anleitung einreichen", contact: "Kontakt", account: "Mein Konto", admin: "Administration" };

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}
function markdownLite(value = "") {
  // Unterstützt echte Zeilenumbrüche sowie als Text gespeicherte \n-Sequenzen.
  // Einzelne maskierte Sternchen werden vor der Markdown-Auswertung zurückgewandelt.
  const normalized = String(value)
    .replace(/\r\n?/g, "\n")
    .replace(/\\+n/g, "\n")
    .replace(/\\\*/g, "*");
  const safe = escapeHtml(normalized);
  const inline = text => text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const lines = safe.split("\n");
  const output = [];
  let paragraph = [];
  let listType = "";
  let listItems = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      output.push("<p>" + inline(paragraph.join(" ")) + "</p>");
      paragraph = [];
    }
  };
  const flushList = () => {
    if (listItems.length) {
      output.push("<" + listType + ">" + listItems.map(item => "<li>" + inline(item) + "</li>").join("") + "</" + listType + ">");
      listItems = [];
      listType = "";
    }
  };

  for (const line of lines) {
    const heading = line.match(/^##\s+(.+)$/);
    const numbered = line.match(/^\d+\.\s+(.+)$/);
    const bulleted = line.match(/^[-*]\s+(.+)$/);

    if (!line.trim()) {
      flushParagraph();
      flushList();
    } else if (heading) {
      flushParagraph();
      flushList();
      output.push("<h2>" + inline(heading[1]) + "</h2>");
    } else if (numbered || bulleted) {
      flushParagraph();
      const nextType = numbered ? "ol" : "ul";
      if (listType && listType !== nextType) flushList();
      listType = nextType;
      listItems.push((numbered || bulleted)[1]);
    } else {
      flushList();
      paragraph.push(line);
    }
  }

  flushParagraph();
  flushList();
  return output.join("");
}
async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { ...(options.body ? { "content-type": "application/json" } : {}), ...(options.headers || {}) },
    credentials: "same-origin"
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Die Anfrage ist fehlgeschlagen.");
  return data;
}
function toast(message) {
  const node = $("#toast");
  node.textContent = message;
  node.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => node.classList.remove("show"), 3200);
}
function applyTheme() {
  const theme = state.themeMode === "auto" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : state.themeMode;
  document.documentElement.dataset.theme = theme;
  $("#themeToggle").textContent = state.themeMode === "auto" ? "◐" : state.themeMode === "dark" ? "☾" : "☀";
  $("#themeToggle").title = `Darstellung: ${state.themeMode === "auto" ? "System" : state.themeMode === "dark" ? "Dunkel" : "Hell"} (klicken zum Wechseln)`;
}
function setPage(page) {
  state.page = page;
  state.category = page === "articles" ? state.category : "";
  $("#breadcrumbCurrent").textContent = pageNames[page] || "Techora";
  document.querySelectorAll("[data-page]").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  $("#sidebar").classList.remove("open");
  render();
}
function articleCard(article) {
  return `<article class="article-card" data-article="${escapeHtml(article.slug)}" tabindex="0" role="button">
    <span class="article-tag">${escapeHtml(article.category)}</span>
    <h3>${escapeHtml(article.title)}</h3><p>${escapeHtml(article.summary)}</p>
    <span class="read-more">Anleitung öffnen →</span></article>`;
}
async function loadArticles(params = {}) {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.category) query.set("category", params.category);
  if (params.platform) query.set("platform", params.platform);
  return (await api("/api/articles?" + query.toString())).articles;
}
function renderHome() {
  view.innerHTML = `
    <section class="hero">
      <div class="eyebrow">WILLKOMMEN BEI TECHORA</div>
      <h1>Technik verstehen.<br>Probleme lösen.</h1>
      <p>Wähle zuerst den passenden Bereich. So findest du Anleitungen für dein Gerät oder allgemeine technische Hilfe.</p>
      <form class="search-wrap" id="homeSearch"><div class="search-box"><span>⌕</span><input id="homeQuery" placeholder="Wonach suchst du? z. B. WLAN, Akku, Bluetooth …" aria-label="Anleitungen durchsuchen"><button type="submit">Suchen</button></div></form>
      <div class="hero-meta"><span>✓ Verständliche Schritt-für-Schritt-Hilfe</span><span>✓ Kostenlos und übersichtlich</span></div>
    </section>
    <div class="section-head"><div><h2>Wobei brauchst du Hilfe?</h2><p>Wähle einen Bereich, um die passenden Anleitungen zu sehen.</p></div></div>
    <section class="category-grid area-grid">
      ${platforms.map(item => `<button class="category-card area-card ${item.available ? "" : "area-disabled"}" data-platform="${item.id}" ${item.available ? "" : "disabled"}><span class="cat-icon">${item.icon}</span><strong>${escapeHtml(item.label)}</strong><small>${escapeHtml(item.description)}</small>${item.available ? '<span class="read-more">Bereich öffnen →</span>' : '<span class="read-more">Demnächst verfügbar</span>'}</button>`).join("")}
      <button class="category-card area-card all-articles-card" data-all-articles><span class="cat-icon">▤</span><strong>Alle Anleitungen</strong><small>Alle veröffentlichten Anleitungen aus sämtlichen Bereichen anzeigen</small><span class="read-more">Gesamte Wissensdatenbank öffnen →</span></button>
    </section>
    <div class="section-head"><div><h2>Probleme lösen</h2><p>Der geführte Assistent hilft dir bei der Suche nach einer Lösung.</p></div></div>
    <section class="assistant-banner"><div class="banner-icon">✧</div><div class="banner-copy"><strong>Techora Problemlösungsassistent</strong><span>Beantworte ein paar einfache Fragen und erhalte passende Schritte aus unserer Wissensdatenbank.</span></div><button class="primary-button" data-page="assistant">Assistent starten →</button></section>
    <div class="section-head"><div><h2>Neu in der Wissensdatenbank</h2><p>Neue Anleitungen aus allen verfügbaren Bereichen.</p></div><button class="text-link" data-page="articles">Alle Anleitungen →</button></div>
    <section class="article-grid" id="homeArticles"><div class="loading-state"><span class="loader"></span>Anleitungen werden geladen …</div></section>`;
  $("#homeSearch").addEventListener("submit", event => { event.preventDefault(); state.query = $("#homeQuery").value.trim(); state.category = ""; setPage("articles"); });
  Promise.all(platforms.filter(item => item.available).map(item => loadArticles({ platform: item.id }))).then(groups => {
    const items = groups.flat().sort((x, y) => String(y.created_at).localeCompare(String(x.created_at)));
    const target = $("#homeArticles");
    if (target) target.innerHTML = items.length ? items.slice(0, 4).map(articleCard).join("") : '<div class="empty-state">Noch keine veröffentlichten Anleitungen vorhanden.</div>';
  }).catch(error => { const target = $("#homeArticles"); if (target) target.innerHTML = `<div class="empty-state">${escapeHtml(error.message)}</div>`; });
}
async function renderArticles() {
  const currentPlatform = platforms.find(item => item.id === state.platform);
  view.innerHTML = `<h1 class="page-title">${currentPlatform ? escapeHtml(currentPlatform.label) + " – Anleitungen" : "Alle Anleitungen"}</h1><p class="page-subtitle">${currentPlatform ? "Durchsuche passende Schritt-für-Schritt-Anleitungen für diesen Bereich." : "Durchsuche die gesamte Techora-Wissensdatenbank mit Anleitungen aus allen Bereichen."}</p>
    <div class="toolbar"><input class="field" id="articleQuery" placeholder="Anleitungen durchsuchen …" value="${escapeHtml(state.query)}"><select class="select-field" id="articleCategory" style="max-width:230px"><option value="">Alle Kategorien</option>${categories.map(c => `<option value="${escapeHtml(c.name)}" ${state.category === c.name ? "selected" : ""}>${escapeHtml(c.name)}</option>`).join("")}</select><button class="primary-button" id="articleSearch">Suchen</button></div>
    <div class="article-sections" id="articleResults"><div class="loading-state"><span class="loader"></span>Suche läuft …</div></div>`;
  const run = async () => {
    state.query = $("#articleQuery").value.trim();
    state.category = $("#articleCategory").value;
    const target = $("#articleResults");
    target.innerHTML = '<div class="loading-state"><span class="loader"></span>Suche läuft …</div>';
    try {
      const items = await loadArticles({ q: state.query, category: state.category, platform: state.platform });
      if (!items.length) {
        target.innerHTML = '<div class="empty-state">Keine passenden Anleitungen gefunden. Du kannst eine neue Anleitung einreichen.</div>';
        return;
      }

      const grouped = new Map();
      for (const article of items) {
        const name = categories.some(category => category.name === article.category) ? article.category : "Weitere Anleitungen";
        if (!grouped.has(name)) grouped.set(name, []);
        grouped.get(name).push(article);
      }
      const orderedNames = [...categories.map(category => category.name), "Weitere Anleitungen"];
      const sections = orderedNames
        .filter(name => grouped.has(name))
        .map(name => {
          const articles = grouped.get(name);
          const description = categories.find(category => category.name === name)?.desc || "Weitere veröffentlichte Beiträge";
          return `<section class="article-section">
            <div class="article-section-heading">
              <div><h2>${escapeHtml(name)}</h2><p>${escapeHtml(description)}</p></div>
              <span class="section-count">${articles.length} ${articles.length === 1 ? "Anleitung" : "Anleitungen"}</span>
            </div>
            <div class="article-grid">${articles.map(articleCard).join("")}</div>
          </section>`;
        });
      target.innerHTML = sections.join("");
    } catch (error) {
      target.innerHTML = `<div class="empty-state">${escapeHtml(error.message)}</div>`;
    }
  };
  $("#articleSearch").addEventListener("click", run);
  $("#articleQuery").addEventListener("keydown", event => { if (event.key === "Enter") run(); });
  $("#articleCategory").addEventListener("change", run);
  run();
}
async function openArticle(slug) {
  try {
    const { article } = await api("/api/articles/" + encodeURIComponent(slug));
    view.innerHTML = `<button class="back-link" data-page="articles">← Zurück zu den Anleitungen</button><article class="content-card">
      <div class="article-top"><span class="article-tag">${escapeHtml(article.category)}</span><span>${escapeHtml(platforms.find(item => item.id === article.platform)?.label || "Technik-Anleitung")}</span></div>
      <h1 class="page-title">${escapeHtml(article.title)}</h1><p class="page-subtitle">${escapeHtml(article.summary)}</p>
      <div class="article-body">${markdownLite(article.content)}</div>
      <div class="notice" style="margin-top:28px">War diese Anleitung hilfreich? Techora entwickelt die Wissensdatenbank laufend weiter.</div>
      <button class="secondary-button" data-page="submit">Eigene Anleitung einreichen</button>
    </article>`;
  } catch (error) { toast(error.message); setPage("articles"); }
}
async function renderAssistant() {
  view.innerHTML = `<h1 class="page-title">Problemlösungsassistent</h1><p class="page-subtitle">Wähle ein Problem. Der Assistent führt dich mit einfachen Fragen zu passenden Lösungsschritten.</p><div class="assistant-layout"><section class="content-card assistant-panel" id="assistantMain"><div class="loading-state"><span class="loader"></span>Assistenten werden geladen …</div></section><aside class="content-card"><span class="article-tag">SO FUNKTIONIERT'S</span><h2>Schritt für Schritt</h2><p class="muted" style="line-height:1.8">Du beantwortest kurze Fragen. Je nach Antwort zeigt Techora den nächsten sinnvollen Prüfschritt oder eine Anleitung aus der Wissensdatenbank.</p><div class="notice">Die Vorschläge stammen aus vorbereiteten Inhalten und werden nicht von einer KI erzeugt.</div><button class="secondary-button" data-page="articles">Anleitungen durchsuchen</button></aside></div>`;
  try {
    const { flows } = await api("/api/assistant/flows");
    $("#assistantMain").innerHTML = `<span class="article-tag">WÄHLE EIN THEMA</span><h2>Wobei brauchst du Hilfe?</h2><p class="muted">Starte mit dem Bereich, der dein Problem am besten beschreibt.</p><div class="assistant-options">${flows.map(f => `<button class="option-button" data-flow="${escapeHtml(f.slug)}"><strong>${escapeHtml(f.title)}</strong><br><span class="muted">${escapeHtml(f.description)}</span></button>`).join("") || '<p class="muted">Noch keine Assistenten verfügbar.</p>'}</div>`;
  } catch (error) { $("#assistantMain").innerHTML = `<div class="notice error">${escapeHtml(error.message)}</div>`; }
}
async function startFlow(slug) {
  try {
    const { flow } = await api("/api/assistant/flows/" + encodeURIComponent(slug));
    state.flow = flow; state.flowStep = flow.start; renderFlowStep();
  } catch (error) { toast(error.message); }
}
function renderFlowStep() {
  const step = state.flow?.steps?.[state.flowStep];
  if (!step) return;
  const target = $("#assistantMain");
  if (step.result) {
    target.innerHTML = `<span class="article-tag">LÖSUNGSVORSCHLAG</span><h2>Das kannst du versuchen</h2><div class="result-panel">${escapeHtml(step.result)}</div><div class="form-actions"><button class="primary-button" id="restartFlow">Neues Problem auswählen</button><button class="secondary-button" data-page="articles">Anleitungen ansehen</button></div>`;
    $("#restartFlow").addEventListener("click", () => renderAssistant());
  } else {
    target.innerHTML = `<span class="article-tag">SCHRITT ${escapeHtml(state.flowStep)}</span><h2>${escapeHtml(step.question)}</h2><p class="muted">Wähle die Antwort, die am besten passt.</p><div class="assistant-options">${(step.options || []).map((option, i) => `<button class="option-button" data-next="${escapeHtml(option.next)}">${escapeHtml(option.label)} <span style="float:right;color:var(--accent)">→</span></button>`).join("")}</div><button class="back-link" id="flowBack" style="margin-top:22px">← Thema wechseln</button>`;
    $("#flowBack").addEventListener("click", () => renderAssistant());
  }
}
function renderSubmit() {
  view.innerHTML = `<h1 class="page-title">Anleitung einreichen</h1><p class="page-subtitle">Teile dein Wissen mit anderen. Jede Einreichung wird vor der Veröffentlichung geprüft.</p>
    <form class="form-card" id="submissionForm">
      <div class="notice">Du kannst mit einem Konto oder als Gast einreichen. Beiträge werden nicht sofort veröffentlicht.</div>
      <div class="form-grid"><div class="form-field"><label for="subTitle">Titel der Anleitung</label><input class="field" id="subTitle" required minlength="8" maxlength="120" placeholder="z. B. Bluetooth-Kopfhörer verbinden"></div><div class="form-field"><label for="subCategory">Kategorie</label><select class="select-field" id="subCategory" required><option value="">Kategorie wählen</option>${categories.map(c => `<option>${escapeHtml(c.name)}</option>`).join("")}</select></div></div>
      <div class="form-field"><label for="subSummary">Kurzbeschreibung</label><input class="field" id="subSummary" required minlength="20" maxlength="300" placeholder="Worum geht es in deiner Anleitung?"></div>
      <div class="form-field"><label for="subContent">Schritt-für-Schritt-Anleitung</label><textarea class="textarea-field" id="subContent" required minlength="40" maxlength="20000" placeholder="Beschreibe die Lösung möglichst verständlich …"></textarea><small>Mindestens 40 Zeichen. Schreibe keine Passwörter oder persönlichen Daten in deine Anleitung.</small></div>
      ${state.user ? `<div class="notice success">Du reichst als <strong>${escapeHtml(state.user.username)}</strong> ein.</div>` : `<div class="form-grid"><div class="form-field"><label for="guestName">Dein Name</label><input class="field" id="guestName" required maxlength="60"></div><div class="form-field"><label for="guestEmail">E-Mail-Adresse</label><input class="field" id="guestEmail" type="email" required maxlength="190"></div></div>`}
      <div class="form-actions"><button class="primary-button" type="submit">Zur Prüfung einreichen</button><span class="muted" style="font-size:10px">Mit dem Absenden stimmst du der Prüfung und möglichen redaktionellen Bearbeitung zu.</span></div>
      <div id="submitMessage"></div>
    </form>`;
  $("#submissionForm").addEventListener("submit", async event => {
    event.preventDefault();
    const button = event.submitter; button.disabled = true; button.textContent = "Wird eingereicht …";
    try {
      const body = { title: $("#subTitle").value, category: $("#subCategory").value, summary: $("#subSummary").value, content: $("#subContent").value };
      if (!state.user) { body.guestName = $("#guestName").value; body.guestEmail = $("#guestEmail").value; }
      const result = await api("/api/submissions", { method: "POST", body: JSON.stringify(body) });
      $("#submitMessage").innerHTML = `<div class="notice success">${escapeHtml(result.message)}</div>`;
      $("#submissionForm").reset();
    } catch (error) { $("#submitMessage").innerHTML = `<div class="notice error">${escapeHtml(error.message)}</div>`; }
    finally { button.disabled = false; button.textContent = "Zur Prüfung einreichen"; }
  });
}
function renderContact() {
  view.innerHTML = `<h1 class="page-title">Kontakt</h1><p class="page-subtitle">Du hast eine Frage, einen Fehler entdeckt oder möchtest einen Vorschlag machen? Schreib uns eine Nachricht.</p>
    <form class="form-card" id="contactForm" style="max-width:760px" novalidate>
      <div class="notice">Deine Nachricht wird vertraulich in der Techora-Datenbank gespeichert und ist nur für die Administration sichtbar. Bitte sende keine Passwörter oder vertraulichen Daten.</div>
      <div class="form-grid">
        <div class="form-field"><label for="contactName">Name (optional)</label><input class="field" id="contactName" maxlength="80" value="${escapeHtml(state.user?.username || "")}" placeholder="Dein Name"></div>
        <div class="form-field"><label for="contactEmail">E-Mail-Adresse (optional)</label><input class="field" id="contactEmail" type="email" maxlength="190" value="${escapeHtml(state.user?.email || "")}" placeholder="name@beispiel.de"><small>Nur ausfüllen, wenn du eine Antwort erhalten möchtest.</small></div>
      </div>
      <div class="form-field"><label for="contactSubject">Betreff</label><input class="field" id="contactSubject" required minlength="3" maxlength="120" placeholder="Worum geht es?"></div>
      <div class="form-field"><label for="contactMessage">Nachricht</label><textarea class="textarea-field" id="contactMessage" required minlength="10" maxlength="10000" placeholder="Beschreibe dein Anliegen möglichst genau …"></textarea><small>Mindestens 10 Zeichen, maximal 10.000 Zeichen.</small></div>
      <div class="form-field" aria-hidden="true" style="position:absolute;left:-10000px"><label for="contactWebsite">Website</label><input class="field" id="contactWebsite" tabindex="-1" autocomplete="off"></div>
      <div class="form-actions"><button class="primary-button" type="submit">Nachricht senden</button></div>
      <div id="contactResult"></div>
    </form>`;
  $("#contactForm").addEventListener("submit", async event => {
    event.preventDefault();
    const messageField = $("#contactMessage");
    const messageText = messageField.value.trim();
    const resultBox = $("#contactResult");
    resultBox.innerHTML = "";
    if (messageText.length < 10) {
      resultBox.innerHTML = '<div class="notice error">Deine Nachricht muss mindestens 10 Zeichen enthalten.</div>';
      messageField.focus();
      return;
    }
    const subjectField = $("#contactSubject");
    if (subjectField.value.trim().length < 3) {
      resultBox.innerHTML = '<div class="notice error">Bitte gib einen Betreff mit mindestens 3 Zeichen ein.</div>';
      subjectField.focus();
      return;
    }
    const emailField = $("#contactEmail");
    if (emailField.value.trim() && !emailField.checkValidity()) {
      resultBox.innerHTML = '<div class="notice error">Bitte gib eine gültige E-Mail-Adresse ein.</div>';
      emailField.focus();
      return;
    }
    const button = event.submitter || $("#contactForm button[type='submit']");
    if (!button) {
      $("#contactResult").innerHTML = '<div class="notice error">Der Senden-Knopf konnte nicht gefunden werden. Bitte lade die Seite neu.</div>';
      return;
    }
    button.disabled = true;
    button.textContent = "Wird gesendet …";
    try {
      const result = await api("/api/contact", { method: "POST", body: JSON.stringify({
        name: $("#contactName").value,
        email: $("#contactEmail").value,
        subject: $("#contactSubject").value,
        message: $("#contactMessage").value,
        website: $("#contactWebsite").value
      }) });
      $("#contactResult").innerHTML = `<div class="notice success">${escapeHtml(result.message)}</div>`;
      $("#contactForm").reset();
    } catch (error) {
      $("#contactResult").innerHTML = `<div class="notice error">${escapeHtml(error.message)}</div>`;
    } finally {
      button.disabled = false;
      button.textContent = "Nachricht senden";
    }
  });
}
function renderAccount() {
  if (state.user) {
    view.innerHTML = `<h1 class="page-title">Mein Konto</h1><p class="page-subtitle">Verwalte deine Techora-Sitzung.</p><section class="form-card"><span class="article-tag">${state.user.role === "admin" ? "ADMINISTRATOR" : "MITGLIED"}</span><h2 style="margin:15px 0 5px">${escapeHtml(state.user.username)}</h2><p class="muted">${escapeHtml(state.user.email)}</p><div class="form-actions"><button class="primary-button" id="logoutButton">Abmelden</button>${state.user.role === "admin" ? '<button class="secondary-button" data-page="admin">Administration öffnen</button>' : ""}</div></section>${state.user.role !== "admin" ? `<section class="form-card" style="max-width:560px;margin-top:18px"><h2>Administrator aktivieren</h2><p class="muted">Wenn du den privaten Einrichtungsschlüssel besitzt, kannst du dieses bestehende Konto zum Administrator hochstufen.</p><form id="activateAdminForm"><div class="form-field"><label for="activateAdminKey">Administrator-Schlüssel</label><input class="field" id="activateAdminKey" type="password" autocomplete="off" required></div><button class="primary-button" type="submit">Admin-Rechte aktivieren</button><div id="activateAdminMessage"></div></form></section>` : ""}`;
    const activateForm = $("#activateAdminForm");
    if (activateForm) activateForm.addEventListener("submit", async event => {
      event.preventDefault();
      const button = activateForm.querySelector("button[type=submit]");
      const message = $("#activateAdminMessage");
      button.disabled = true;
      try {
        const result = await api("/api/auth/activate-admin", { method: "POST", body: JSON.stringify({ adminSetupKey: $("#activateAdminKey").value }) });
        message.innerHTML = `<div class="notice success">${escapeHtml(result.message)}</div>`;
        await loadUser();
        if (state.user?.role === "admin") setTimeout(() => renderAccount(), 700);
      } catch (error) {
        message.innerHTML = `<div class="notice error">${escapeHtml(error.message)}</div>`;
      } finally { button.disabled = false; }
    });
    $("#logoutButton").addEventListener("click", async () => { try { await api("/api/auth/logout", { method: "POST" }); state.user = null; updateAvatar(); toast("Du wurdest abgemeldet."); renderAccount(); } catch (error) { toast(error.message); } });
    return;
  }
  view.innerHTML = `<h1 class="page-title">Willkommen bei Techora</h1><p class="page-subtitle">Melde dich an oder erstelle ein kostenloses Konto.</p><section class="form-card" style="max-width:560px">
    <div class="form-actions" style="margin-bottom:20px"><button class="secondary-button" id="loginTab">Anmelden</button><button class="secondary-button" id="registerTab">Registrieren</button></div>
    <form id="authForm" novalidate><div class="form-field"><label for="authEmail">E-Mail-Adresse</label><input class="field" id="authEmail" type="email" required autocomplete="email"></div>
      <div id="registerFields" hidden><div class="form-field"><label for="authUsername">Benutzername</label><input class="field" id="authUsername" minlength="3" maxlength="24" autocomplete="username"></div><div class="form-field"><label for="adminSetupKey">Administrator-Schlüssel (nur bei der Ersteinrichtung)</label><input class="field" id="adminSetupKey" type="password" autocomplete="off"><small>Normalerweise leer lassen. Nur mit dem privaten Schlüssel des Website-Betreibers wird ein Administratorkonto erstellt.</small></div></div>
      <div class="form-field"><label for="authPassword">Passwort</label><input class="field" id="authPassword" type="password" required minlength="10" autocomplete="current-password"></div>
      <button class="primary-button" type="submit" id="authSubmit">Anmelden</button><div id="authMessage"></div></form>
    </section>`;
  state.authMode = "login";
  const setMode = mode => { state.authMode = mode; $("#registerFields").hidden = mode !== "register"; $("#authUsername").required = mode === "register"; $("#authPassword").autocomplete = mode === "register" ? "new-password" : "current-password"; $("#authPassword").minLength = mode === "register" ? 10 : 1; $("#authSubmit").textContent = mode === "register" ? "Konto erstellen" : "Anmelden"; $("#loginTab").classList.toggle("primary-button", mode === "login"); $("#registerTab").classList.toggle("primary-button", mode === "register"); };
  $("#loginTab").addEventListener("click", () => setMode("login"));
  $("#registerTab").addEventListener("click", () => setMode("register"));
  setMode("login");
  $("#authForm").addEventListener("submit", async event => {
    event.preventDefault();
    const emailInput = $("#authEmail");
    const usernameInput = $("#authUsername");
    const passwordInput = $("#authPassword");
    const message = $("#authMessage");
    message.innerHTML = "";
    if (!emailInput.checkValidity()) {
      message.innerHTML = '<div class="notice error">Bitte gib eine gültige E-Mail-Adresse ein.</div>';
      emailInput.focus();
      return;
    }
    if (state.authMode === "register" && usernameInput.value.trim().length < 3) {
      message.innerHTML = '<div class="notice error">Der Benutzername muss mindestens 3 Zeichen lang sein.</div>';
      usernameInput.focus();
      return;
    }
    if (state.authMode === "register" && passwordInput.value.length < 10) {
      message.innerHTML = '<div class="notice error">Dein Passwort ist zu kurz. Es muss mindestens 10 Zeichen enthalten.</div>';
      passwordInput.focus();
      return;
    }
    if (!passwordInput.value) {
      message.innerHTML = '<div class="notice error">Bitte gib dein Passwort ein.</div>';
      passwordInput.focus();
      return;
    }
    const button = $("#authSubmit"); button.disabled = true;
    try {
      if (state.authMode === "register") {
        await api("/api/auth/register", { method: "POST", body: JSON.stringify({ email: $("#authEmail").value, username: $("#authUsername").value, password: $("#authPassword").value, adminSetupKey: $("#adminSetupKey").value }) });
        $("#authMessage").innerHTML = '<div class="notice success">Konto erstellt. Du kannst dich jetzt anmelden.</div>'; setMode("login");
      } else {
        await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email: $("#authEmail").value, password: $("#authPassword").value }) });
        await loadUser(); updateAvatar(); toast("Anmeldung erfolgreich."); renderAccount();
      }
    } catch (error) { $("#authMessage").innerHTML = `<div class="notice error">${escapeHtml(error.message)}</div>`; }
    finally { button.disabled = false; }
  });
}
async function renderAdmin() {
  if (!state.user || state.user.role !== "admin") { view.innerHTML = '<div class="notice error">Du benötigst Administratorrechte, um diesen Bereich zu öffnen.</div>'; return; }
  view.innerHTML = `<h1 class="page-title">Administration</h1><p class="page-subtitle">Verwalte eingereichte Anleitungen und Nachrichten von Besuchern.</p>
    <section class="content-card"><div class="section-head" style="margin-top:0"><div><h2>Offene Einreichungen</h2><p>Beiträge werden erst nach deiner Freigabe veröffentlicht.</p></div><button class="secondary-button" id="reloadAdmin">Aktualisieren</button></div><div id="pendingList"><div class="loading-state"><span class="loader"></span>Einreichungen werden geladen …</div></div></section>
    <section class="content-card" style="margin-top:18px"><div class="section-head" style="margin-top:0"><div><h2>Kontakt-Nachrichten</h2><p>Nachrichten aus dem Kontaktformular. Offene Nachrichten stehen zuerst.</p></div><button class="secondary-button" id="reloadContacts">Aktualisieren</button></div><div id="contactMessagesList"><div class="loading-state"><span class="loader"></span>Nachrichten werden geladen …</div></div></section>`;
  const load = async () => {
    try {
      const { submissions } = await api("/api/admin/submissions");
      $("#pendingList").innerHTML = submissions.length ? submissions.map(item => `<article class="admin-item"><span class="article-tag">${escapeHtml(item.category)} · ${escapeHtml(item.platform)}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.summary)}</p><p>${escapeHtml(item.content.slice(0,650))}${item.content.length > 650 ? " …" : ""}</p><small class="muted">Eingereicht: ${escapeHtml(item.created_at)} · ${item.user_id ? "Mitglied" : "Gast: " + escapeHtml(item.guest_name || "")}</small><div class="admin-actions"><button class="primary-button" data-review="approve" data-id="${item.id}">Veröffentlichen</button><button class="danger-button" data-review="reject" data-id="${item.id}">Ablehnen</button></div></article>`).join("") : '<div class="empty-state">Keine offenen Einreichungen. Alles erledigt!</div>';
    } catch (error) { $("#pendingList").innerHTML = `<div class="notice error">${escapeHtml(error.message)}</div>`; }
  };
  const loadContacts = async () => {
    try {
      const { messages } = await api("/api/admin/contact-messages");
      $("#contactMessagesList").innerHTML = messages.length ? messages.map(item => `<article class="admin-item">
        <span class="article-tag">${item.status === "open" ? "OFFEN" : "ERLEDIGT"}</span>
        <h3>${escapeHtml(item.subject)}</h3>
        <p style="white-space:pre-wrap">${escapeHtml(item.message)}</p>
        <small class="muted">Eingegangen: ${escapeHtml(item.created_at)} · ${escapeHtml(item.sender_name || "Ohne Namen")}${item.sender_email ? " · " + escapeHtml(item.sender_email) : " · Keine Antwortadresse angegeben"}</small>
        <div class="admin-actions">${item.sender_email ? `<a class="secondary-button" href="mailto:${encodeURIComponent(item.sender_email)}">Antworten</a>` : ""}<button class="${item.status === "open" ? "primary-button" : "secondary-button"}" data-contact-status="${item.status === "open" ? "closed" : "open"}" data-contact-id="${item.id}">${item.status === "open" ? "Als erledigt markieren" : "Wieder öffnen"}</button></div>
      </article>`).join("") : '<div class="empty-state">Noch keine Kontakt-Nachrichten vorhanden.</div>';
    } catch (error) { $("#contactMessagesList").innerHTML = `<div class="notice error">${escapeHtml(error.message)}</div>`; }
  };
  $("#reloadAdmin").addEventListener("click", load);
  $("#reloadContacts").addEventListener("click", loadContacts);
  await Promise.all([load(), loadContacts()]);
}
async function loadUser() {
  try { const data = await api("/api/me"); state.user = data.user; } catch { state.user = null; }
  updateAvatar();
}
function updateAvatar() { $("#accountButton").textContent = state.user ? state.user.username.slice(0,1).toUpperCase() : "J"; }
async function render() {
  if (state.page === "home") renderHome();
  else if (state.page === "articles") await renderArticles();
  else if (state.page === "assistant") await renderAssistant();
  else if (state.page === "submit") renderSubmit();
  else if (state.page === "contact") renderContact();
  else if (state.page === "account") renderAccount();
  else if (state.page === "admin") await renderAdmin();
}
document.addEventListener("click", event => {
  const areaSelectButton = event.target.closest("[data-area-select]");
  if (areaSelectButton) { event.preventDefault(); state.category = ""; state.query = ""; setPage("home"); return; }
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) { event.preventDefault(); setPage(pageButton.dataset.page); return; }
  const allArticlesButton = event.target.closest("[data-all-articles]");
  if (allArticlesButton) { state.platform = ""; state.category = ""; state.query = ""; setPage("articles"); return; }
  const categoryButton = event.target.closest("[data-category]");
  if (categoryButton) { state.category = categoryButton.dataset.category; state.query = ""; setPage("articles"); return; }
  const platformButton = event.target.closest("[data-platform]");
  if (platformButton) {
    const selected = platforms.find(item => item.id === platformButton.dataset.platform);
    if (!selected?.available) return;
    state.platform = selected.id; state.category = ""; state.query = ""; state.flow = null;
    const picker = $("#platformSelect"); if (picker) picker.value = selected.id;
    setPage("articles"); return;
  }
  const articleButton = event.target.closest("[data-article]");
  if (articleButton) { openArticle(articleButton.dataset.article); return; }
  const flowButton = event.target.closest("[data-flow]");
  if (flowButton) { startFlow(flowButton.dataset.flow); return; }
  const nextButton = event.target.closest("[data-next]");
  if (nextButton) { state.flowStep = nextButton.dataset.next; renderFlowStep(); return; }
  const contactStatusButton = event.target.closest("[data-contact-status]");
  if (contactStatusButton) {
    const button = contactStatusButton;
    button.disabled = true;
    api("/api/admin/contact-messages/" + button.dataset.contactId, { method: "POST", body: JSON.stringify({ status: button.dataset.contactStatus }) })
      .then(result => { toast(result.message); renderAdmin(); })
      .catch(error => { toast(error.message); button.disabled = false; });
    return;
  }
  const reviewButton = event.target.closest("[data-review]");
  if (reviewButton) {
    const button = reviewButton; button.disabled = true;
    api("/api/admin/submissions/" + button.dataset.id, { method: "POST", body: JSON.stringify({ action: button.dataset.review }) })
      .then(result => { toast(result.message); renderAdmin(); }).catch(error => { toast(error.message); button.disabled = false; });
  }
});
$("#themeToggle").addEventListener("click", () => {
  state.themeMode = state.themeMode === "auto" ? "light" : state.themeMode === "light" ? "dark" : "auto";
  localStorage.setItem("techora-theme", state.themeMode); applyTheme();
});
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => { if (state.themeMode === "auto") applyTheme(); });
$("#mobileMenu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#platformSelect").addEventListener("change", event => {
  const selected = platforms.find(item => item.id === event.target.value);
  if (!selected?.available) { event.target.value = state.platform; return; }
  state.platform = selected.id; state.category = ""; state.query = ""; setPage("articles");
});
$("#accountButton").addEventListener("click", () => setPage("account"));
$("#year").textContent = new Date().getFullYear();
applyTheme();
loadUser().finally(() => setPage("home"));
