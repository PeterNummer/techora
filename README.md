# Techora

Techora ist ein Android-first-Hilfeportal mit durchsuchbarer Wissensdatenbank, geführtem Problemlösungsassistenten und einer Community für eigene Anleitungen. Windows-Unterstützung ist als spätere Erweiterung vorbereitet.

## Funktionen

- Responsive Oberfläche im Fluent-Design mit hellem, dunklem und automatischem Design
- Android-Kategorien und durchsuchbare Anleitungen
- Datenbankgestützter Problemlösungsassistent (ohne KI)
- Anleitungen können von Gästen und Mitgliedern eingereicht werden
- Jede Einreichung wird vor Veröffentlichung von einem Administrator geprüft
- Registrierung, Anmeldung und geschützte Administrationsoberfläche
- Plattform-Feld in der Datenbank für die spätere Windows-Erweiterung

## Technik

- Cloudflare Workers und Static Assets
- Cloudflare D1
- HTML, CSS und Vanilla JavaScript
- Web Crypto PBKDF2-SHA-256 mit 100.000 Iterationen (Cloudflare-kompatibel)

## Veröffentlichung über Cloudflare (wie bei den anderen Projekten)

Techora wird direkt über die Git-Integration von Cloudflare veröffentlicht. Dafür sind keine GitHub-Actions-Secrets und keine lokale PowerShell nötig.

### Cloudflare Build-Einstellungen

In **Cloudflare → Workers & Pages → Create application → Connect to Git** das Repository `PeterNummer/techora` auswählen und folgende Einstellungen verwenden:

- Production branch: `main`
- Root directory: `/` (Repository-Wurzel)
- Build command: leer lassen
- Deploy command: `npx wrangler deploy --config wrangler.jsonc`

Danach veröffentlicht Cloudflare neue Commits auf `main` automatisch.

### D1-Datenbank

1. In Cloudflare unter **Workers & Pages → D1 SQL Database** eine eigene Datenbank namens `techora-db` erstellen.
2. Die Database ID in `wrangler.jsonc` bei `d1_databases[0].database_id` eintragen. Der Platzhalter `REPLACE_WITH_YOUR_D1_DATABASE_ID` muss ersetzt werden.
3. Das SQL aus `schema.sql` einmalig im SQL-Editor dieser D1-Datenbank ausführen.
4. Sicherstellen, dass der Worker die D1-Bindung `DB` verwendet.

### Ersten Administrator einrichten

1. Öffne beim Worker **Settings → Variables and Secrets**.
2. Lege das Secret `ADMIN_SETUP_KEY` mit einem langen, privaten Wert an.
3. Öffne Techora und gehe zu **Mein Konto → Registrieren**.
4. Trage Benutzername, E-Mail, Passwort und den privaten Administrator-Schlüssel ein.
5. Nach erfolgreicher Erstellung das Secret `ADMIN_SETUP_KEY` wieder entfernen.

Gib den Administrator-Schlüssel niemals weiter. Normale Registrierungen ohne diesen Schlüssel erhalten nur die Mitgliedsrolle.

## Lokale Entwicklung (optional)

Wenn du später lokal entwickeln möchtest, kannst du Node.js installieren und `npm install`, `npm run db:init` und `npm run dev` verwenden. Für die Veröffentlichung über Cloudflare ist das nicht notwendig.

## Sicherheitshinweis

Passwörter werden mit PBKDF2-SHA-256 und 100.000 Iterationen abgeleitet. Sitzungen verwenden zufällige Tokens, in der Datenbank werden nur deren SHA-256-Hashes gespeichert. Sitzungscookies sind HttpOnly und auf HTTPS mit Secure markiert.
