-- Zusätzliche Anleitungen für Smartphone allgemein und Allgemeine Technik.
-- Diese Migration kann mehrfach ausgeführt werden.

INSERT OR IGNORE INTO articles (platform,title,slug,summary,category,content) VALUES
('smartphone','Smartphone neu starten','smartphone-neu-starten','Ein Neustart kann kleinere Störungen beheben und hilft bei der Fehlersuche.','Apps & Handy','## Smartphone neu starten

1. Speichere offene Arbeiten und schließe wichtige Vorgänge.
2. Halte die Ein-/Aus-Taste gedrückt oder öffne das Ein/Aus-Menü über die Schnelleinstellungen.
3. Wähle „Neu starten“.
4. Warte, bis das Gerät wieder vollständig gestartet ist.
5. Prüfe, ob das ursprüngliche Problem weiterhin besteht.

Wenn das Gerät nicht reagiert, unterscheiden sich die erzwungenen Neustart-Tastenkombinationen je nach Hersteller. Suche dafür in der offiziellen Hilfe des Geräteherstellers.'),

('smartphone','Flugmodus ein- und ausschalten','smartphone-flugmodus-ein-ausschalten','So unterbrichst du vorübergehend Mobilfunk-, WLAN- und Bluetooth-Verbindungen.','WLAN & Internet','## Flugmodus verwenden

1. Wische vom oberen Bildschirmrand nach unten, um die Schnelleinstellungen zu öffnen.
2. Suche das Flugzeug-Symbol.
3. Tippe auf „Flugmodus“, um ihn einzuschalten.
4. Warte einige Sekunden.
5. Tippe erneut darauf, um den Flugmodus auszuschalten.
6. Prüfe, ob Mobilfunk und Internet wieder verfügbar sind.

**Hinweis:** WLAN und Bluetooth können bei vielen Geräten im Flugmodus manuell wieder eingeschaltet werden. Befolge im Flugzeug immer die Anweisungen der Fluggesellschaft.'),

('smartphone','Smartphone mit einem WLAN verbinden','smartphone-mit-wlan-verbinden','Verbinde dein Smartphone mit einem bekannten drahtlosen Netzwerk.','WLAN & Internet','## WLAN-Verbindung herstellen

1. Öffne die Einstellungen deines Smartphones.
2. Tippe auf „WLAN“ oder „Netzwerk und Internet“.
3. Aktiviere WLAN.
4. Wähle den Namen deines Netzwerks aus.
5. Gib das WLAN-Passwort ein und bestätige.
6. Warte, bis „Verbunden“ angezeigt wird.

Achte darauf, dass du das richtige Netzwerk auswählst. Bei öffentlichen WLANs solltest du keine sensiblen Vorgänge durchführen, wenn die Verbindung nicht vertrauenswürdig ist.'),

('smartphone','Akkuverbrauch prüfen','smartphone-akkuverbrauch-pruefen','Finde heraus, welche Apps und Funktionen besonders viel Energie verbrauchen.','Akku & Energie','## Akkuverbrauch ansehen

1. Öffne die Einstellungen.
2. Suche nach „Akku“ oder „Batterie“.
3. Öffne die Verbrauchsübersicht.
4. Prüfe, welche Apps besonders viel Energie verwendet haben.
5. Aktualisiere auffällige Apps und prüfe deren Hintergrundaktivität.
6. Beobachte den Verbrauch nach einigen Stunden erneut.

Die Menünamen und angezeigten Werte unterscheiden sich je nach Gerät. Beende nicht wahllos Systemprozesse und installiere keine unbekannten Akku-Optimierer.'),

('smartphone','Bluetooth-Kopfhörer verbinden','smartphone-bluetooth-kopfhoerer-verbinden','Kopple kabellose Kopfhörer mit deinem Smartphone.','Bluetooth','## Kopfhörer koppeln

1. Lade die Kopfhörer ausreichend auf.
2. Aktiviere den Kopplungsmodus der Kopfhörer. Die genaue Bedienung steht in deren Anleitung.
3. Öffne auf dem Smartphone die Bluetooth-Einstellungen.
4. Aktiviere Bluetooth und warte, bis der Name der Kopfhörer erscheint.
5. Tippe auf den Namen und bestätige die Kopplung.
6. Spiele einen kurzen Ton ab, um die Verbindung zu testen.

Wenn die Kopfhörer nicht erscheinen, trenne sie gegebenenfalls von einem anderen Gerät und starte beide Geräte neu.'),

('smartphone','Speicherplatz auf dem Smartphone prüfen','smartphone-speicherplatz-pruefen','Überprüfe, wie viel Speicher belegt und noch frei ist.','Leistung','## Speicherübersicht öffnen

1. Öffne die Einstellungen.
2. Suche nach „Speicher“.
3. Warte, bis die Übersicht geladen wurde.
4. Prüfe, ob Apps, Fotos, Videos oder andere Dateien besonders viel Platz belegen.
5. Sichere wichtige Dateien, bevor du etwas löschst.
6. Entferne nur Inhalte, die du sicher nicht mehr benötigst.

**Achtung:** Das Löschen von App-Daten kann Konten, Einstellungen oder lokal gespeicherte Inhalte entfernen. Das ist nicht dasselbe wie das Leeren eines Caches.'),

('general','Router richtig neu starten','general-router-neu-starten','So startest du deinen Router geordnet neu, wenn Internet oder WLAN Probleme machen.','WLAN & Internet','## Router neu starten

1. Informiere andere Personen im Haushalt, dass die Verbindung kurz unterbrochen wird.
2. Nutze, falls vorhanden, die Neustart-Funktion in der Router-Oberfläche.
3. Alternativ trenne den Router kurz vom Strom.
4. Warte etwa 30 Sekunden und verbinde ihn wieder mit dem Strom.
5. Warte einige Minuten, bis die Statusanzeigen wieder normal leuchten.
6. Teste die Verbindung mit einem Gerät.

Drücke nicht die Reset-Taste: Ein Zurücksetzen auf Werkseinstellungen kann deine persönlichen Router-Einstellungen löschen.'),

('general','WLAN-Signal verbessern','general-wlan-signal-verbessern','Mit diesen einfachen Maßnahmen kannst du die WLAN-Abdeckung zu Hause verbessern.','WLAN & Internet','## WLAN-Abdeckung verbessern

1. Stelle den Router möglichst frei und zentral auf.
2. Vermeide geschlossene Schränke und Plätze direkt am Boden.
3. Halte etwas Abstand zu großen Metallflächen und anderen möglichen Störquellen.
4. Teste die Verbindung in verschiedenen Räumen.
5. Prüfe, ob dein Router unterschiedliche WLAN-Bänder anbietet.
6. Aktualisiere die Router-Firmware über die offizielle Verwaltungsoberfläche.

Ein WLAN-Repeater kann in größeren Wohnungen helfen. Stelle ihn dort auf, wo das ursprüngliche WLAN noch stabil ankommt.'),

('general','Internetgeschwindigkeit testen','general-internetgeschwindigkeit-testen','Miss die Geschwindigkeit deiner Internetverbindung und ordne das Ergebnis ein.','WLAN & Internet','## Geschwindigkeit messen

1. Beende große Downloads und Videostreams auf anderen Geräten, soweit möglich.
2. Verbinde ein Gerät möglichst direkt per Netzwerkkabel mit dem Router, wenn du die Anschlussleistung prüfen möchtest.
3. Öffne eine seriöse Breitbandmessung oder den Geschwindigkeitstest deines Internetanbieters.
4. Starte die Messung und notiere Download, Upload und Latenz.
5. Wiederhole den Test zu einem anderen Zeitpunkt.
6. Vergleiche die Werte mit den Angaben deines Tarifs.

WLAN-Messungen hängen zusätzlich von Entfernung, Wänden und Funkstörungen ab. Ein einzelner Test beweist noch keine dauerhafte Störung.'),

('general','2,4-GHz- und 5-GHz-WLAN verstehen','general-wlan-24-und-5-ghz','Erfahre, worin sich die beiden häufigen WLAN-Frequenzbereiche unterscheiden.','WLAN & Internet','## Die Unterschiede

- **2,4 GHz:** Reicht häufig weiter und kommt besser durch Wände, ist aber oft stärker ausgelastet.
- **5 GHz:** Bietet häufig höhere Datenraten auf kürzere Entfernung, wird durch Wände stärker gedämpft.
- **Gerätekompatibilität:** Nicht jedes ältere Gerät unterstützt beide Frequenzbereiche.

## Welches Band soll ich wählen?

1. Nutze 5 GHz, wenn dein Gerät in der Nähe des Routers eine schnelle Verbindung benötigt.
2. Probiere 2,4 GHz bei größerer Entfernung oder wenn ein Gerät nur dieses Band unterstützt.
3. Wenn dein Router beide Bänder unter einem Namen zusammenfasst, kann er kompatible Geräte automatisch verbinden.'),

('general','Netzwerkkabel richtig anschließen','general-netzwerkkabel-anschliessen','Verbinde Computer, Konsole oder anderes Gerät per LAN-Kabel mit dem Router.','WLAN & Internet','## LAN-Verbindung herstellen

1. Suche einen freien LAN-Anschluss am Router.
2. Stecke ein Ende des Netzwerkkabels dort ein.
3. Verbinde das andere Ende mit dem LAN-Anschluss deines Geräts.
4. Warte, bis die Netzwerkverbindung erkannt wird.
5. Prüfe, ob das Gerät eine Internetverbindung hat.

Wenn keine Verbindung zustande kommt, teste einen anderen LAN-Anschluss oder ein anderes Kabel. Verwende keinen Anschluss, dessen Funktion du nicht kennst, wenn dein Router spezielle WAN- oder Telefonanschlüsse besitzt.'),

('general','Browser-Cache und Cookies verstehen','general-browser-cache-cookies','Was Cache und Cookies speichern und wann das Löschen helfen kann.','Sicherheit','## Cache und Cookies

- **Cache:** Speichert Teile von Webseiten, damit sie schneller geladen werden können.
- **Cookies:** Speichern beispielsweise Sitzungsinformationen und Website-Einstellungen.

## Daten gezielt löschen

1. Öffne die Einstellungen deines Browsers.
2. Suche nach „Browserdaten löschen“ oder „Datenschutz“.
3. Wähle den gewünschten Zeitraum.
4. Markiere nur die Datenarten, die du wirklich löschen möchtest.
5. Bestätige den Vorgang.

**Wichtig:** Wenn du Cookies löschst, wirst du auf manchen Webseiten abgemeldet. Gespeicherte Passwörter solltest du nicht versehentlich mitlöschen.');
