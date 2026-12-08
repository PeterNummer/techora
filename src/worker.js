const ITERATIONS = 100000;
const encoder = new TextEncoder();

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
}
function bytesToHex(bytes) {
  return [...new Uint8Array(bytes)].map(v => v.toString(16).padStart(2, "0")).join("");
}
function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary);
}
function base64ToBytes(value) {
  return Uint8Array.from(atob(value), c => c.charCodeAt(0));
}
async function sha256(value) {
  return bytesToHex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}
async function derivePassword(password, saltB64) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: base64ToBytes(saltB64), iterations: ITERATIONS, hash: "SHA-256" },
    key,
    256
  );
  return bytesToHex(bits);
}
function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function cookieValue(request, name) {
  const cookie = request.headers.get("Cookie") || "";
  const part = cookie.split(";").map(v => v.trim()).find(v => v.startsWith(name + "="));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : "";
}
function sessionCookie(request, token, maxAge) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `techora_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure}`;
}
async function currentUser(request, env) {
  const token = cookieValue(request, "techora_session");
  if (!token) return null;
  const tokenHash = await sha256(token);
  return await env.DB.prepare(
    "SELECT u.id, u.username, u.email, u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND datetime(s.expires_at)>datetime('now')"
  ).bind(tokenHash).first();
}
async function readBody(request) {
  const raw = await request.text();
  if (raw.length > 60000) throw new Error("Die Anfrage ist zu groß.");
  return raw ? JSON.parse(raw) : {};
}
function slugify(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "artikel";
}
async function requireAdmin(request, env) {
  const user = await currentUser(request, env);
  return user?.role === "admin" ? user : null;
}

async function api(request, env) {
  if (!env.DB) return json({ error: "Die Datenbank ist noch nicht verbunden. Bitte zuerst Cloudflare D1 einrichten." }, 503);
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  try {
    if (path === "/api/health" && method === "GET") {
      return json({ ok: true, service: "Techora API", version: "0.1.0" });
    }

    if (path === "/api/auth/activate-admin" && method === "POST") {
      const user = await currentUser(request, env);
      if (!user) return json({ error: "Bitte melde dich zuerst an." }, 401);
      if (user.role === "admin") return json({ ok: true, message: "Dieses Konto ist bereits Administrator." });
      if (!env.ADMIN_SETUP_KEY) return json({ error: "Der Administrator-Schlüssel ist auf dem Server nicht eingerichtet." }, 503);
      const body = await readBody(request);
      const setupSecret = String(body.adminSetupKey || "");
      if (!safeEqual(setupSecret, env.ADMIN_SETUP_KEY)) return json({ error: "Der Administrator-Schlüssel ist falsch." }, 403);
      await env.DB.prepare("UPDATE users SET role='admin' WHERE id=?").bind(user.id).run();
      return json({ ok: true, message: "Dein Konto wurde zum Administrator hochgestuft. Bitte melde dich einmal ab und wieder an." });
    }

    if (path === "/api/auth/register" && method === "POST") {
      const body = await readBody(request);
      const username = String(body.username || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      if (username.length < 3 || username.length > 24) return json({ error: "Der Benutzername muss 3 bis 24 Zeichen lang sein." }, 400);
      if (!/^[\p{L}\p{N}_.-]+$/u.test(username)) return json({ error: "Der Benutzername enthält ungültige Zeichen." }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) return json({ error: "Bitte gib eine gültige E-Mail-Adresse ein." }, 400);
      if (password.length < 10 || password.length > 128) return json({ error: "Das Passwort muss mindestens 10 Zeichen lang sein." }, 400);
      const existing = await env.DB.prepare("SELECT id FROM users WHERE email=? OR username=?").bind(email, username).first();
      if (existing) return json({ error: "E-Mail-Adresse oder Benutzername ist bereits vergeben." }, 409);

      const salt = crypto.getRandomValues(new Uint8Array(16));
      const saltB64 = bytesToBase64(salt);
      const passwordHash = await derivePassword(password, saltB64);
      const setupSecret = String(body.adminSetupKey || "");
      const isAdmin = Boolean(env.ADMIN_SETUP_KEY && safeEqual(setupSecret, env.ADMIN_SETUP_KEY));
      const result = await env.DB.prepare(
        "INSERT INTO users (username,email,password_hash,password_salt,role) VALUES (?,?,?,?,?)"
      ).bind(username, email, passwordHash, saltB64, isAdmin ? "admin" : "member").run();
      return json({ ok: true, message: isAdmin ? "Administratorkonto erstellt. Du kannst dich jetzt anmelden." : "Konto erstellt. Du kannst dich jetzt anmelden." }, 201);
    }

    if (path === "/api/auth/login" && method === "POST") {
      const body = await readBody(request);
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const user = await env.DB.prepare("SELECT id,email,password_hash,password_salt FROM users WHERE email=?").bind(email).first();
      if (!user) return json({ error: "E-Mail-Adresse oder Passwort ist falsch." }, 401);
      const candidate = await derivePassword(password, user.password_salt);
      if (!safeEqual(candidate, user.password_hash)) return json({ error: "E-Mail-Adresse oder Passwort ist falsch." }, 401);
      const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
      const token = bytesToBase64(tokenBytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
      const tokenHash = await sha256(token);
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      await env.DB.prepare("INSERT INTO sessions (user_id,token_hash,expires_at) VALUES (?,?,?)").bind(user.id, tokenHash, expiresAt).run();
      return json({ ok: true }, 200, { "set-cookie": sessionCookie(request, token, 30 * 24 * 60 * 60) });
    }

    if (path === "/api/auth/logout" && method === "POST") {
      const token = cookieValue(request, "techora_session");
      if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha256(token)).run();
      return json({ ok: true }, 200, { "set-cookie": sessionCookie(request, "", 0) });
    }

    if (path === "/api/me" && method === "GET") {
      return json({ user: await currentUser(request, env) });
    }

    if (path === "/api/articles" && method === "GET") {
      const q = (url.searchParams.get("q") || "").trim().slice(0, 100).toLowerCase();
      const category = (url.searchParams.get("category") || "").trim().slice(0, 60);
      const platformParam = url.searchParams.get("platform");
      const platform = platformParam === null ? "" : platformParam.trim().slice(0, 20);
      if (platform && !["smartphone", "android", "general", "windows"].includes(platform)) return json({ error: "Unbekanntes Betriebssystem." }, 400);

      const assetResponse = await env.ASSETS.fetch(new Request(new URL("/data/guides.json", request.url)));
      if (!assetResponse.ok) throw new Error("Die Anleitungsdatei konnte nicht geladen werden.");
      const catalog = await assetResponse.json();
      const builtIn = Array.isArray(catalog.guides) ? catalog.guides : [];
      const approvedRows = await env.DB.prepare(
        "SELECT id,platform,title,summary,category,content,created_at FROM submissions WHERE status='approved' ORDER BY created_at DESC"
      ).all();
      const submitted = (approvedRows.results || []).map(item => ({
        ...item,
        slug: slugify(item.title) + "-" + item.id
      }));
      let articles = [...builtIn, ...submitted];
      if (platform) articles = articles.filter(item => item.platform === platform);
      if (category && category !== "Alle") articles = articles.filter(item => item.category === category);
      if (q) articles = articles.filter(item => [item.title, item.summary, item.content].some(value => String(value || "").toLowerCase().includes(q)));
      articles.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
      return json({ articles: articles.slice(0, 60) });
    }

    if (path.startsWith("/api/articles/") && method === "GET") {
      const slug = decodeURIComponent(path.slice("/api/articles/".length));
      const assetResponse = await env.ASSETS.fetch(new Request(new URL("/data/guides.json", request.url)));
      if (!assetResponse.ok) throw new Error("Die Anleitungsdatei konnte nicht geladen werden.");
      const catalog = await assetResponse.json();
      let article = (Array.isArray(catalog.guides) ? catalog.guides : []).find(item => item.slug === slug) || null;
      if (!article) {
        const approvedRows = await env.DB.prepare(
          "SELECT id,platform,title,summary,category,content,created_at FROM submissions WHERE status='approved'"
        ).all();
        const item = (approvedRows.results || []).find(row => slugify(row.title) + "-" + row.id === slug);
        if (item) article = { ...item, slug };
      }
      return article ? json({ article }) : json({ error: "Anleitung nicht gefunden." }, 404);
    }

    if (path === "/api/assistant/flows" && method === "GET") {
      const platform = (url.searchParams.get("platform") || "android").trim().slice(0, 20);
      if (!["smartphone", "android", "general", "windows"].includes(platform)) return json({ error: "Unbekanntes Betriebssystem." }, 400);
      const rows = await env.DB.prepare("SELECT slug,title,description FROM assistant_flows WHERE platform=? ORDER BY title").bind(platform).all();
      return json({ flows: rows.results || [] });
    }

    if (path.startsWith("/api/assistant/flows/") && method === "GET") {
      const slug = decodeURIComponent(path.slice("/api/assistant/flows/".length));
      const platform = (url.searchParams.get("platform") || "android").trim().slice(0, 20);
      if (!["smartphone", "android", "general", "windows"].includes(platform)) return json({ error: "Unbekanntes Betriebssystem." }, 400);
      const flow = await env.DB.prepare("SELECT slug,title,description,flow_json FROM assistant_flows WHERE slug=? AND platform=?").bind(slug, platform).first();
      if (!flow) return json({ error: "Assistent nicht gefunden." }, 404);
      let data;
      try { data = JSON.parse(flow.flow_json); } catch { return json({ error: "Dieser Assistent ist momentan nicht verfügbar." }, 500); }
      return json({ flow: { slug: flow.slug, title: flow.title, description: flow.description, ...data } });
    }

    if (path === "/api/submissions" && method === "POST") {
      const body = await readBody(request);
      const platform = String(body.platform || "android").trim();
      if (!["smartphone", "android", "general", "windows"].includes(platform)) return json({ error: "Bitte wähle ein unterstütztes Betriebssystem." }, 400);
      const title = String(body.title || "").trim();
      const summary = String(body.summary || "").trim();
      const category = String(body.category || "").trim();
      const content = String(body.content || "").trim();
      const guestName = String(body.guestName || "").trim().slice(0, 60);
      const guestEmail = String(body.guestEmail || "").trim().slice(0, 190);
      const user = await currentUser(request, env);
      if (title.length < 8 || title.length > 120) return json({ error: "Der Titel muss 8 bis 120 Zeichen lang sein." }, 400);
      if (summary.length < 20 || summary.length > 300) return json({ error: "Die Kurzbeschreibung muss 20 bis 300 Zeichen lang sein." }, 400);
      if (category.length < 2 || category.length > 60) return json({ error: "Bitte wähle eine Kategorie." }, 400);
      if (content.length < 40 || content.length > 20000) return json({ error: "Die Anleitung muss 40 bis 20.000 Zeichen lang sein." }, 400);
      if (!user && (!guestName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail))) return json({ error: "Als Gast benötigen wir deinen Namen und eine gültige E-Mail-Adresse." }, 400);
      await env.DB.prepare(
        "INSERT INTO submissions (platform,title,summary,category,content,guest_name,guest_email,user_id) VALUES (?,?,?,?,?,?,?,?)"
      ).bind(platform, title, summary, category, content, user ? null : guestName, user ? null : guestEmail, user?.id || null).run();
      return json({ ok: true, message: "Vielen Dank! Deine Anleitung wurde zur Prüfung eingereicht." }, 201);
    }

    if (path === "/api/contact" && method === "POST") {
      const body = await readBody(request);
      // Unsichtbares Feld als einfacher Spam-Schutz.
      if (String(body.website || "").trim()) return json({ ok: true, message: "Vielen Dank für deine Nachricht." }, 201);
      const subject = String(body.subject || "").trim();
      const message = String(body.message || "").trim();
      const senderName = String(body.name || "").trim().slice(0, 80);
      const senderEmail = String(body.email || "").trim().toLowerCase().slice(0, 190);
      const user = await currentUser(request, env);
      const email = senderEmail || user?.email || "";
      const name = senderName || user?.username || "";
      if (subject.length < 3 || subject.length > 120) return json({ error: "Der Betreff muss 3 bis 120 Zeichen lang sein." }, 400);
      if (message.length < 10 || message.length > 10000) return json({ error: "Die Nachricht muss 10 bis 10.000 Zeichen lang sein." }, 400);
      if (senderEmail && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(senderEmail)) return json({ error: "Bitte gib eine gültige E-Mail-Adresse ein." }, 400);
      await env.DB.prepare(
        "INSERT INTO contact_messages (user_id,sender_name,sender_email,subject,message) VALUES (?,?,?,?,?)"
      ).bind(user?.id || null, name || null, email || null, subject, message).run();
      return json({ ok: true, message: "Vielen Dank! Deine Nachricht wurde an Techora übermittelt." }, 201);
    }

    if (path === "/api/admin/contact-messages" && method === "GET") {
      const admin = await requireAdmin(request, env);
      if (!admin) return json({ error: "Keine Berechtigung." }, 403);
      const rows = await env.DB.prepare("SELECT * FROM contact_messages ORDER BY CASE status WHEN 'open' THEN 0 ELSE 1 END, created_at DESC LIMIT 200").all();
      return json({ messages: rows.results || [] });
    }

    const contactReviewMatch = path.match(/^\\/api\\/admin\\/contact-messages\\/(\\d+)$/);
    if (contactReviewMatch && method === "POST") {
      const admin = await requireAdmin(request, env);
      if (!admin) return json({ error: "Keine Berechtigung." }, 403);
      const id = Number(contactReviewMatch[1]);
      const body = await readBody(request);
      const status = String(body.status || "");
      if (!["open", "closed"].includes(status)) return json({ error: "Ungültiger Nachrichtenstatus." }, 400);
      const result = await env.DB.prepare(
        "UPDATE contact_messages SET status=?, closed_at=CASE WHEN ?='closed' THEN CURRENT_TIMESTAMP ELSE NULL END WHERE id=?"
      ).bind(status, status, id).run();
      if (!result.meta?.changes) return json({ error: "Nachricht nicht gefunden." }, 404);
      return json({ ok: true, message: status === "closed" ? "Nachricht als erledigt markiert." : "Nachricht wieder geöffnet." });
    }

    if (path === "/api/admin/submissions" && method === "GET") {
      const admin = await requireAdmin(request, env);
      if (!admin) return json({ error: "Keine Berechtigung." }, 403);
      const rows = await env.DB.prepare("SELECT * FROM submissions WHERE status='pending' ORDER BY created_at ASC LIMIT 100").all();
      return json({ submissions: rows.results || [] });
    }

    const reviewMatch = path.match(/^\/api\/admin\/submissions\/(\d+)$/);
    if (reviewMatch && method === "POST") {
      const admin = await requireAdmin(request, env);
      if (!admin) return json({ error: "Keine Berechtigung." }, 403);
      const id = Number(reviewMatch[1]);
      const body = await readBody(request);
      const action = String(body.action || "");
      const submission = await env.DB.prepare("SELECT * FROM submissions WHERE id=? AND status='pending'").bind(id).first();
      if (!submission) return json({ error: "Einreichung nicht gefunden." }, 404);
      if (action === "reject") {
        await env.DB.prepare("UPDATE submissions SET status='rejected',reviewed_at=CURRENT_TIMESTAMP WHERE id=?").bind(id).run();
        return json({ ok: true, message: "Einreichung abgelehnt." });
      }
      if (action !== "approve") return json({ error: "Ungültige Aktion." }, 400);
      await env.DB.prepare("UPDATE submissions SET status='approved',reviewed_at=CURRENT_TIMESTAMP WHERE id=?").bind(id).run();
      return json({ ok: true, message: "Anleitung veröffentlicht. Sie bleibt als freigegebene Einreichung in der Datenbank." });
    }

    return json({ error: "API-Endpunkt nicht gefunden." }, 404);
  } catch (error) {
    if (error instanceof SyntaxError) return json({ error: "Ungültige JSON-Anfrage." }, 400);
    console.error("Techora API error:", error);
    return json({ error: "Interner Fehler. Bitte versuche es später erneut." }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) return api(request, env);
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("Techora assets are not configured.", { status: 503 });
  }
};
