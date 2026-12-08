-- Verschiebt bereits veröffentlichte Nutzer-Anleitungen aus der alten articles-Tabelle
-- in submissions. Vorgefertigte Anleitungen liegen ab jetzt in public/data/guides.json.
-- Bereits vorhandene freigegebene Einreichungen werden nicht doppelt übernommen.

INSERT INTO submissions (platform,title,summary,category,content,user_id,status,created_at,reviewed_at)
SELECT a.platform,a.title,a.summary,a.category,a.content,a.author_id,'approved',a.created_at,a.updated_at
FROM articles a
WHERE a.slug NOT IN ('android-wlan-verbindet-sich-nicht', 'android-bluetooth-geraet-wird-nicht-gefunden', 'android-smartphone-reagiert-langsam', 'android-mobile-daten-funktionieren-nicht', 'android-wlan-hotspot-einrichten', 'android-speicherplatz-freigeben', 'android-app-stuerzt-staendig-ab', 'android-android-updates-installieren', 'android-screenshot-erstellen', 'android-standard-apps-aendern', 'android-qr-code-scannen', 'smartphone-neu-starten', 'smartphone-flugmodus-ein-ausschalten', 'smartphone-mit-wlan-verbinden', 'smartphone-akkuverbrauch-pruefen', 'smartphone-bluetooth-kopfhoerer-verbinden', 'smartphone-speicherplatz-pruefen', 'general-router-neu-starten', 'general-wlan-signal-verbessern', 'general-internetgeschwindigkeit-testen', 'general-wlan-24-und-5-ghz', 'general-netzwerkkabel-anschliessen', 'general-browser-cache-cookies')
  AND NOT EXISTS (
    SELECT 1 FROM submissions s
    WHERE s.title=a.title AND s.content=a.content
  );

DROP TABLE IF EXISTS articles;
