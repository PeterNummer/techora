PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK(role IN ('member','admin')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL DEFAULT 'android',
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  summary TEXT NOT NULL,
  category TEXT NOT NULL,
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('draft','published')),
  author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL DEFAULT 'android',
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  category TEXT NOT NULL,
  content TEXT NOT NULL,
  guest_name TEXT,
  guest_email TEXT,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TEXT
);

CREATE TABLE IF NOT EXISTS assistant_flows (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL DEFAULT 'android',
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  flow_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_articles_status_platform ON articles(status, platform);
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON submissions(status);
CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);

INSERT OR IGNORE INTO articles (platform,title,slug,summary,category,content) VALUES
('android','Android: WLAN verbindet sich nicht','android-wlan-verbindet-sich-nicht','Prüfe die häufigsten Ursachen, wenn dein Smartphone keine WLAN-Verbindung herstellt.','WLAN & Internet','## WLAN-Verbindung prüfen\n\n1. Schalte WLAN aus und nach einigen Sekunden wieder ein.\n2. Prüfe, ob andere Geräte mit demselben Netzwerk verbunden sind.\n3. Starte dein Smartphone und gegebenenfalls den Router neu.\n4. Öffne die WLAN-Einstellungen, wähle das Netzwerk und verbinde dich erneut.\n\n**Hinweis:** Das Löschen eines gespeicherten Netzwerks entfernt auch dessen gespeichertes Passwort.'),
('android','Bluetooth-Gerät wird nicht gefunden','android-bluetooth-geraet-wird-nicht-gefunden','So gehst du vor, wenn Kopfhörer oder andere Bluetooth-Geräte nicht angezeigt werden.','Bluetooth','## Bluetooth prüfen\n\n1. Aktiviere Bluetooth auf beiden Geräten.\n2. Versetze das Zubehör in den Kopplungsmodus.\n3. Halte die Geräte in geringer Entfernung.\n4. Öffne auf Android die Bluetooth-Einstellungen und suche erneut.\n5. Falls es weiterhin nicht erscheint, starte beide Geräte neu.'),
('android','Android-Smartphone reagiert langsam','android-smartphone-reagiert-langsam','Einige einfache Prüfungen, wenn Apps oder Menüs verzögert reagieren.','Leistung','## Smartphone reagiert langsam\n\n1. Starte das Smartphone neu.\n2. Prüfe, ob ausreichend freier Speicher vorhanden ist.\n3. Installiere verfügbare System- und App-Updates.\n4. Schließe Apps, die du gerade nicht benötigst.\n\nVermeide sogenannte Cleaner-Apps, die weitreichende Berechtigungen verlangen.');

INSERT OR IGNORE INTO assistant_flows (platform,slug,title,description,flow_json) VALUES
('android','wifi','WLAN funktioniert nicht','Finde heraus, warum dein Android-Gerät keine WLAN-Verbindung herstellt.','{"start":"q1","steps":{"q1":{"question":"Was genau passiert?","options":[{"label":"Mein WLAN wird nicht angezeigt","next":"a1"},{"label":"Das Netzwerk wird angezeigt, aber die Verbindung klappt nicht","next":"q2"},{"label":"Ich bin verbunden, aber habe kein Internet","next":"q3"}]},"q2":{"question":"Funktioniert das WLAN auf anderen Geräten?","options":[{"label":"Ja, andere Geräte funktionieren","next":"a2"},{"label":"Nein, kein Gerät hat Internet","next":"a3"},{"label":"Ich weiß es nicht","next":"a3"}]},"q3":{"question":"Haben andere Geräte im selben WLAN Internet?","options":[{"label":"Ja","next":"a4"},{"label":"Nein","next":"a3"}]},"a1":{"result":"Prüfe, ob der Router eingeschaltet ist und andere Geräte das Netzwerk sehen. Schalte WLAN am Smartphone kurz aus und wieder ein. Wenn das Netzwerk weiterhin fehlt, starte den Router neu."},"a2":{"result":"Das Problem liegt wahrscheinlich an der Verbindung deines Smartphones. Starte das Gerät neu und verbinde dich erneut. Falls nötig, entferne das gespeicherte Netzwerk und gib das WLAN-Passwort erneut ein."},"a3":{"result":"Starte den Router neu und prüfe dessen Statusanzeigen. Warte einige Minuten. Wenn weiterhin kein Gerät Internet hat, kann eine Störung beim Internetanbieter vorliegen."},"a4":{"result":"Schalte den Flugmodus kurz ein und wieder aus. Deaktiviere gegebenenfalls VPN- oder Filter-Apps testweise. Prüfe außerdem Datum und Uhrzeit sowie verfügbare Android-Updates."}}}'),
('android','battery','Akku entlädt sich schnell','Finde mögliche Ursachen für einen ungewöhnlich hohen Akkuverbrauch.','{"start":"q1","steps":{"q1":{"question":"Wann fällt dir der hohe Verbrauch besonders auf?","options":[{"label":"Auch wenn ich das Handy kaum benutze","next":"a1"},{"label":"Während ich bestimmte Apps nutze","next":"q2"},{"label":"Seit einem Update","next":"a3"}]},"q2":{"question":"Betrifft es hauptsächlich eine bestimmte App?","options":[{"label":"Ja","next":"a2"},{"label":"Mehrere Apps","next":"a1"}]},"a1":{"result":"Öffne Einstellungen > Akku und prüfe die Verbrauchsübersicht. Starte das Smartphone neu und installiere verfügbare Updates. Wenn der Verbrauch plötzlich stark gestiegen ist, beobachte, welche App oben in der Liste steht."},"a2":{"result":"Prüfe unter Einstellungen > Apps > [App] > Akku die Hintergrundnutzung. Aktualisiere die App. Ändere Berechtigungen nur, wenn du die jeweilige Funktion nicht benötigst."},"a3":{"result":"Nach größeren Updates kann Android vorübergehend im Hintergrund arbeiten. Lass das Gerät vollständig aktualisieren, starte es neu und beobachte den Verbrauch über die nächsten Ladezyklen."}}}'),
('android','slow-phone','Handy ist langsam','Finde einfache Schritte, um ein langsames Android-Smartphone zu überprüfen.','{"start":"q1","steps":{"q1":{"question":"Ist das ganze Smartphone langsam oder nur eine App?","options":[{"label":"Das ganze Smartphone","next":"a1"},{"label":"Nur eine bestimmte App","next":"a2"}]},"a1":{"result":"Starte das Smartphone neu. Prüfe den freien Speicher und installiere Systemupdates. Wenn das Gerät sehr warm ist, lass es zunächst abkühlen."},"a2":{"result":"Aktualisiere die betroffene App und starte sie neu. Prüfe, ob eine Internetverbindung erforderlich ist und ob andere Apps normal funktionieren."}}}');
