-- Vereinfacht die 12 Anleitungen für Smartphone allgemein und Allgemeine Technik.
-- Diese Migration kann mehrfach ausgeführt werden.

UPDATE articles SET summary='So startest du dein Smartphone neu.', content='## Smartphone neu starten

1. Speichere, was du gerade machst.
2. Öffne das Ein/Aus-Menü.
3. Tippe auf „Neu starten“.
4. Warte, bis das Smartphone wieder an ist.
5. Prüfe, ob das Problem weg ist.

Die genaue Bedienung kann je nach Gerät etwas anders sein.' WHERE slug='smartphone-neu-starten';

UPDATE articles SET summary='So schaltest du den Flugmodus ein und wieder aus.', content='## Flugmodus verwenden

1. Wische vom oberen Bildschirmrand nach unten.
2. Suche das Flugzeug-Symbol.
3. Tippe darauf, um den Flugmodus einzuschalten.
4. Warte kurz.
5. Tippe noch einmal darauf, um ihn auszuschalten.

Danach sollten Mobilfunk und Internet wieder funktionieren. Im Flugzeug beachte bitte die Anweisungen der Fluggesellschaft.' WHERE slug='smartphone-flugmodus-ein-ausschalten';

UPDATE articles SET summary='So verbindest du dein Smartphone mit einem WLAN.', content='## Mit WLAN verbinden

1. Öffne die Einstellungen.
2. Tippe auf „WLAN“.
3. Schalte WLAN ein.
4. Wähle dein Netzwerk aus.
5. Gib das WLAN-Passwort ein.
6. Warte, bis „Verbunden“ angezeigt wird.' WHERE slug='smartphone-mit-wlan-verbinden';

UPDATE articles SET summary='So findest du heraus, welche Apps viel Akku verbrauchen.', content='## Akkuverbrauch prüfen

1. Öffne die Einstellungen.
2. Suche nach „Akku“ oder „Batterie“.
3. Öffne die Akku-Übersicht.
4. Schau nach, welche Apps viel Akku verbrauchen.
5. Prüfe, ob du diese Apps wirklich brauchst oder aktualisieren kannst.

Die Menüs können je nach Smartphone anders aussehen.' WHERE slug='smartphone-akkuverbrauch-pruefen';

UPDATE articles SET summary='So verbindest du kabellose Kopfhörer mit deinem Smartphone.', content='## Kopfhörer verbinden

1. Schalte deine Kopfhörer ein.
2. Aktiviere den Kopplungsmodus. Wie das geht, steht in der Anleitung der Kopfhörer.
3. Öffne die Bluetooth-Einstellungen auf deinem Smartphone.
4. Schalte Bluetooth ein.
5. Tippe auf den Namen deiner Kopfhörer.
6. Bestätige die Verbindung.

Wenn die Kopfhörer nicht angezeigt werden, starte sie und dein Smartphone neu.' WHERE slug='smartphone-bluetooth-kopfhoerer-verbinden';

UPDATE articles SET summary='So prüfst du, wie viel Speicherplatz noch frei ist.', content='## Speicherplatz prüfen

1. Öffne die Einstellungen.
2. Suche nach „Speicher“.
3. Warte, bis die Übersicht erscheint.
4. Dort siehst du, wie viel Speicher belegt und frei ist.
5. Lösche nur Dateien oder Apps, die du nicht mehr brauchst.

Sichere wichtige Fotos und Dateien vorher. Lösche keine App-Daten, wenn du nicht weißt, was dabei verloren gehen kann.' WHERE slug='smartphone-speicherplatz-pruefen';

UPDATE articles SET summary='So startest du deinen Router neu.', content='## Router neu starten

1. Sage anderen Personen kurz Bescheid: Das Internet fällt für einige Minuten aus.
2. Ziehe den Stromstecker des Routers heraus.
3. Warte etwa 30 Sekunden.
4. Stecke den Stromstecker wieder ein.
5. Warte einige Minuten, bis der Router gestartet ist.
6. Prüfe, ob das Internet wieder funktioniert.

Drücke nicht die Reset-Taste. Sie kann den Router auf Werkseinstellungen zurücksetzen.' WHERE slug='general-router-neu-starten';

UPDATE articles SET summary='Mit diesen Tipps kannst du dein WLAN verbessern.', content='## WLAN verbessern

1. Stelle den Router möglichst frei auf.
2. Stelle ihn möglichst nicht auf den Boden oder in einen Schrank.
3. Halte ihn von großen Metallflächen fern.
4. Teste das WLAN in verschiedenen Räumen.
5. Starte den Router bei Problemen neu.

Wenn das WLAN nicht überall reicht, kann ein WLAN-Repeater helfen.' WHERE slug='general-wlan-signal-verbessern';

UPDATE articles SET summary='So testest du, wie schnell deine Internetverbindung ist.', content='## Internetgeschwindigkeit testen

1. Öffne einen Internet-Geschwindigkeitstest.
2. Starte den Test.
3. Warte, bis das Ergebnis angezeigt wird.
4. Du siehst dann Download, Upload und Ping.
5. Wiederhole den Test später noch einmal.

Andere Geräte und eine schlechte WLAN-Verbindung können das Ergebnis beeinflussen.' WHERE slug='general-internetgeschwindigkeit-testen';

UPDATE articles SET summary='Der einfache Unterschied zwischen 2,4-GHz- und 5-GHz-WLAN.', content='## 2,4 GHz oder 5 GHz?

- **2,4 GHz:** Reicht oft weiter und kommt besser durch Wände.
- **5 GHz:** Ist oft schneller, hat aber eine kürzere Reichweite.
- **Wichtig:** Nicht jedes Gerät unterstützt beide WLAN-Arten.

## Was soll ich wählen?

Nutze 5 GHz, wenn du nah am Router bist. Nutze 2,4 GHz, wenn du weiter entfernt bist oder dein Gerät nur dieses Band unterstützt.' WHERE slug='general-wlan-24-und-5-ghz';

UPDATE articles SET summary='So verbindest du deinen Computer oder deine Konsole per LAN-Kabel.', content='## LAN-Kabel anschließen

1. Suche einen freien LAN-Anschluss am Router.
2. Stecke ein Ende des Kabels in den Router.
3. Stecke das andere Ende in deinen Computer oder deine Konsole.
4. Warte kurz.
5. Prüfe, ob die Internetverbindung funktioniert.

Wenn es nicht klappt, probiere einen anderen LAN-Anschluss oder ein anderes Kabel.' WHERE slug='general-netzwerkkabel-anschliessen';

UPDATE articles SET summary='Einfach erklärt: Cache und Cookies im Browser.', content='## Was sind Cache und Cookies?

- **Cache:** Speichert Teile von Webseiten, damit sie schneller laden.
- **Cookies:** Speichern zum Beispiel Einstellungen oder deinen Login-Status.

## Browserdaten löschen

1. Öffne die Einstellungen deines Browsers.
2. Suche nach „Browserdaten löschen“.
3. Wähle aus, welche Daten gelöscht werden sollen.
4. Bestätige.

Achtung: Wenn du Cookies löschst, wirst du auf manchen Webseiten abgemeldet.' WHERE slug='general-browser-cache-cookies';
