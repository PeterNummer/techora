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

## Einrichtung ohne PowerShell

Die Website kann über GitHub Actions veröffentlicht werden. Dafür ist keine lokale PowerShell und keine lokale Installation erforderlich.

### 1. D1-Datenbank in Cloudflare erstellen

1. Öffne das [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Wähle **Workers & Pages → D1 SQL Database**.
3. Erstelle eine Datenbank mit dem Namen `techora-db`.
4. Kopiere die angezeigte **Database ID**.

### 2. GitHub Secrets hinterlegen

Öffne im GitHub-Repository **Settings → Secrets and variables → Actions** und lege diese drei Repository-Secrets an:

- `CLOUDFLARE_API_TOKEN`: Cloudflare API-Token mit Berechtigungen zum Verwalten und Bereitstellen von Workers sowie zum Ausführen von D1-Abfragen.
- `CLOUDFLARE_ACCOUNT_ID`: deine Cloudflare Account ID.
- `TECHORA_D1_DATABASE_ID`: die Database ID aus Schritt 1.

Die Werte bleiben als GitHub Secrets geschützt und werden nicht in den Quellcode geschrieben.

### 3. Veröffentlichen

Nach dem Hinterlegen der drei Secrets startet die Veröffentlichung automatisch bei einem Push auf den Branch `main`. Du kannst sie auch unter **GitHub → Actions → Deploy Techora → Run workflow** manuell starten.

Der Workflow setzt die D1-ID während des Deployments ein, aktualisiert das Datenbankschema und veröffentlicht anschließend die Website.

### 4. Ersten Administrator einrichten

1. Öffne in Cloudflare **Workers & Pages → techora → Settings → Variables and Secrets**.
2. Lege das Secret `ADMIN_SETUP_KEY` mit einem langen, zufälligen privaten Wert an.
3. Öffne deine veröffentlichte Techora-Website und gehe zu **Mein Konto → Registrieren**.
4. Trage Benutzername, E-Mail, Passwort und den privaten Administrator-Schlüssel ein.
5. Nach erfolgreicher Erstellung kannst du das Secret `ADMIN_SETUP_KEY` in Cloudflare wieder entfernen.

Gib den Administrator-Schlüssel niemals weiter. Normale Registrierungen ohne diesen Schlüssel erhalten nur die Mitgliedsrolle.

## Lokale Entwicklung (optional)

Wenn du später lokal entwickeln möchtest, kannst du Node.js installieren und `npm install`, `npm run db:init` und `npm run dev` verwenden. Das ist für den normalen GitHub-Actions-Deploy nicht notwendig.

## Sicherheitshinweis

Passwörter werden mit PBKDF2-SHA-256 und 100.000 Iterationen abgeleitet. Sitzungen verwenden zufällige Tokens, in der Datenbank werden nur deren SHA-256-Hashes gespeichert. Sitzungscookies sind HttpOnly und auf HTTPS mit Secure markiert.
