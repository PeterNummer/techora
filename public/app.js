const $ = (selector, root = document) => root.querySelector(selector);
const view = $("#view");
const platforms = [
  { id: "smartphone", label: "Smartphone allgemein", available: true, description: "Hilfe, die für viele Smartphones gilt", icon: "📱" },
  { id: "android", label: "Android", available: true, description: "Anleitungen speziell für Android", icon: "🤖" },
  { id: "general", label: "Allgemeine Technik", available: true, description: "WLAN, Router und technische Grundlagen", icon: "🌐" },
  { id: "windows", label: "Windows", available: false, description: "PC-Hilfe folgt später", icon: "💻" }
];
const state = { page: "home", platform: platforms.some(item => item.id === localStorage.getItem("techora-platform") && item.available) ? localStorage.getItem("techora-platform") : "smartphone", user: null, category: "", query: "", flow: null, flowStep: null, authMode: "login", themeMode: localStorage.getItem("techora-theme") || "auto" };
const categories = [
  { name: "WLAN & Internet", icon: "⌁", desc: "Verbindung, Router und mobile Daten" },
  { name: "Bluetooth", icon: "ᛒ", desc: "Kopfhörer und andere Geräte verbinden" },
  { name: "Akku & Energie", icon: "ϟ", desc: "Laufzeit und Energieverbrauch" },
  { name: "Leistung", icon: "◈", desc: "Wenn dein Smartphone langsam ist" },
  { name: "Sicherheit", icon: "⬡", desc: "Datenschutz und Geräteschutz" },
  { name: "Apps & Handy", icon: "▦", desc: "Apps, Einstellungen und Funktionen" }
];
const pageNames = { home: "Startseite", articles: "Anleitungen", assistant: "Problemlöser", submit: "Anleitung einreichen", account: "Mein Konto", admin: "Administration" };

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}
function markdownLite(value = "") {
  const safe = escapeHtml(value.replace(/\\\\n/g, "\n"));
  return safe.split(/\n/).map(line => {
    if (line.startsWith("## ")) return `<h2>${line.slice(3)}</h2>`;
    if (line.startsWith("- ") || line.startsWith("* ")) return `<li>${line.slice(2)}</li>`;
    if (/^\d+\. /.test(line)) return `<li>${line.replace(/^\d+\. /, "")}</li>`;
    if (!line.trim()) return "";
    return `<p>${line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")}</p>`;
  }).join("").replace(/(?:<li>.*?<\/li>\s*)+/gs, block => `<ul>${block}</ul>`);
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
  syncPlatformSelector();
  document.querySelectorAll("[data-page]").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  $("#sidebar").classList.remove("open");
  render();
}
function syncPlatformSelector() {
  const selector = $("#platformSelect");
  if (selector) selector.value = state.platform;
  const pill = $("#platformLabel");
  if (pill) pill.textContent = platforms.find(item => item.id === state.platform)?.label || "Smartphone allgemein";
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
  query.set("platform", params.platform || state.platform);
  return (await api("/api/articles?" + query.toString())).articles;
}
function renderHome() {
  view.innerHTML = `
    <section class="hero">
      <div class="eyebrow">WILLKOMMEN BEI TECHORA</div>
      <h1>Technik verstehen.<br>Probleme lösen.</h1>
      <p>Wähle zuerst den passenden Bereich. So findest du Anleitungen für dein Gerät oder allgemeine technische Hilfe.</p>
      <form class="search-wrap" id="homeSearch">
        <div class="search-box"><span>⌕</span><input id="homeQuery" placeholder="Wonach suchst du? z. B. WLAN, Akku, Bluetooth …" aria-label="Anleitungen durchsuchen"><button type="submit">Suchen</button></div>
      </form>
      <div class="hero-meta"><span>✓ Verständliche Schritt-für-Schritt-Hilfe</span><span>✓ Kostenlos und übersichtlich</span></div>
    </section>
    <div class="section-head"><div><h2>Wobei brauchst du Hilfe?</h2><p>Wähle einen Bereich, um die passenden Anleitungen zu sehen.</p></div></div>
    <section class="category-grid area-grid">
      ${platforms.map(item => `<button class="category-card area-card ${item.available ? "" : "area-disabled"}" data-platform="${item.id}" ${item.available ? "" : "disabled"}>
        <span class="cat-icon">${item.icon}</span><strong>${escapeHtml(item.label)}</strong><small>${escapeHtml(item.description)}</small>${item.available ? '<span class="read-more">Bereich öffnen →</span>' : '<span class="read-more">Demnächst verfügbar</span>'}</button>`).join("")}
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
