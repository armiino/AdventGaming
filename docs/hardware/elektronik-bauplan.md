# Adventsbaum – Elektronikplan und Aufbau-Checkliste

Stand: 29. November 2026 · Version 1.0 · Aufbau ohne Löten

## 1. Ziel und Status

Ein ESP32-S3 steuert eine Kette mit 50 einzeln adressierbaren RGB-LEDs. Am Baum hängen 24 Geschenke. Nach einem gelösten Spiel auf dem Handy leuchten die LEDs des zugeordneten Geschenks. Die Spiele laufen im Handy-Browser; der ESP32 liefert die Webseite und steuert das Licht.

Diese Datei ist unsere Arbeitsgrundlage: von der Kontrolle der gelieferten Teile bis zum Funktionstest. Die Kästchen werden erst nach tatsächlicher Durchführung abgehakt.

**Bestellgrundlage:** die zuletzt gemeinsam festgelegte Einkaufsliste. LED-Kette und Jokari wurden ausdrücklich als bestellt bestätigt. Für die übrigen Positionen liegen hier keine Bestellbestätigungen vor; ihre tatsächliche Lieferung und Ausführung wird unten geprüft. Der zusätzliche Knipex ist optional.

**Noch vor dem endgültigen Aufbau zu klären:**

- [ ] Kabelaufnahme am gelieferten ESP-Schraubklemmenadapter prüfen: zulässiger Querschnitt, Abisolierlänge, Litze direkt oder mit Aderendhülse.
- [ ] Anschlussausführung am Bulgin-Sicherungshalter prüfen; Herstellerunterlagen nennen Schraubanschlüsse und maximal 1 mm², aber keine eindeutige Hülsenvorgabe.
- [ ] Befestigung in der vorhandenen Holzbox festlegen: geeignete Montageunterlage, Abstandshalter und passende Schrauben. Diese Kleinteile sind noch nicht abschließend ausgewählt.

Solange eine Klemme hinsichtlich Leiteraufnahme ungeklärt ist, wird dieser Anschluss nicht unter Spannung gesetzt. Ein passendes Aussehen allein ersetzt keine Anschlussangabe. Fotos der geöffneten Anschlüsse und die beiliegende Anleitung helfen bei der Klärung; falls nötig ist eine Hersteller-/Händlerauskunft erforderlich.

## 2. Teile aus unserer Einkaufsliste

### BerryBase

| Geliefert/geprüft | Menge laut Liste | Artikelnummer | Verwendung |
|---|---:|---|---|
| [ ] | 1 | ESP32-S3-N16R8 | Espressif ESP32-S3-DevKitC-1, 16 MB Flash, 8 MB PSRAM, aufgelötete Stiftleisten |
| [ ] | 1 | GST25E05-P1J | Mean Well Steckernetzteil, 5 V Gleichspannung, 4 A |
| [ ] | 1 | 77145-10 | USB-C auf Micro-USB-B, Datenkabel zum Programmieren |
| [ ] | 2 | MSW330R.25 | 330-Ω-Widerstand; 1 eingebaut, 1 Ersatz |
| [ ] | 2 | ELK1M16VAWH | 1000-µF-/16-V-Elko; 1 eingebaut, 1 Ersatz |
| [ ] | 6 | W222-412-1 | WAGO 222, zweifach |
| [ ] | 2 | W222-413-1 | WAGO 222, dreifach |
| [ ] | 3 | W222-415-1 | WAGO 222, fünffach; einschließlich Reserve |
| [ ] | 1 Rolle | E-175-11 | 0,75-mm²-Kupferlitze, schwarz, 10 m: GND/Minus |
| [ ] | 1 Rolle | E-175-17 | 0,75-mm²-Kupferlitze, orange, 10 m: Plus |
| [ ] | 1 Rolle | E-175-13 | 0,75-mm²-Kupferlitze, gelb, 10 m: Signalleitungen |
| [ ] | 1 Rolle | 89867 | Selbstverschweißendes Isolierband |
| [ ] | 1 Packung | T1535551 | Kabelbinder |
| [ ] | 1 Packung | T1535565 | Befestigungssockel für Kabelbinder |
| [ ] | 1, falls nicht vorhanden | UT131A | Multimeter mit Messleitungen |
| [ ] | 1 Packung, falls nicht vorhanden | 45182 | AAA-Batterien; zwei für das Multimeter |
| [ ] | 1 Satz, falls nicht vorhanden | 77837 | Kleine Schraubendreher für die Anschlussklemmen |

Die drei Litzenrollen liefern Materialreserve; wir verbauen keine 30 m Zuleitung. Leitungen in der Box und bis zur ersten LED bleiben möglichst kurz. Eine frühere 0,14-mm²-Litze ersetzt nicht unsere geplante 0,75-mm²-Stromzuleitung.

### Weitere Bestellungen

| Geliefert/geprüft | Menge | Teil | Herkunft |
|---|---:|---|---|
| [ ] | 1 | ALITOVE, 50 WS2811-Pixel, **5 V**, farbige Adern; besprochene ASIN B01AG923GI | Amazon |
| [ ] | 1 | Jokari Super 4 Pro, Artikel 20200 | Amazon |
| [ ] | optional 1 | Knipex Super Knips 78 03 125 | Amazon; nicht Voraussetzung zum Kabelkürzen |
| [ ] | 1 | ESP32-S3-Schraubklemmenadapter, **44 Pins**, Reihenabstand 23/25,5 mm | Smartfactory24 |
| [ ] | 1 | Adafruit Pixel Shifter **6066**, mit montierten Schraubklemmen | Paradisetronic |
| [ ] | 1 | **DELOCK 65524**, DC-Buchse 5,5 × 2,1 mm auf Druckklemmen | Reichelt |
| [ ] | 1 | **BUL FX0385**, geschlossener Sicherungshalter für 5 × 20 mm, Schraubanschlüsse | Reichelt |
| [ ] | 3 | **SCH 0001.1009**, 3,15 A flink, 5 × 20 mm; 1 eingebaut, 2 Ersatz | Reichelt |

Für diese Variante werden Breadboard, Dupont-Kabel, Lochrasterplatine, einzelner SN74AHCT125N und zusätzlicher 100-nF-Kondensator nicht benötigt. Das große Abstandshalterset DBSET-25-NB, das gekaufte Gehäuse und die dafür genannten Bohrer wurden verworfen. Das bedeutet nicht, dass die Befestigung in der Holzbox entfällt.

## 3. Begriffe und Grundregeln

- **5 V / Plus:** Stromversorgung der LED-Kette und des ESP-Boards über dessen 5V-Anschluss.
- **3V3:** 3,3-V-Ausgang des ESP-Boards. Hieraus versorgen wir den Pixel Shifter; die LED-Kette gehört nicht hierhin.
- **GND / Minus:** gemeinsamer Rückleiter aller Baugruppen.
- **GPIO4:** der ausgewählte Steuerausgang am ESP; gemeint ist die Beschriftung „4“, nicht der vierte Kontakt von oben.
- **DIN:** Dateneingang der ersten LED. Das andere Ende der Kette ist der Datenausgang.
- **WAGO 222:** Alle Öffnungen einer einzelnen Klemme sind elektrisch miteinander verbunden. Plus und Minus dürfen deshalb niemals in dieselbe WAGO.

Nur an der 5-V-Seite arbeiten. Das Steckernetzteil bleibt geschlossen und außerhalb der Box. Vor dem Schneiden, Umklemmen oder Stecken immer Netzteil und USB abziehen. Nach dem Ausschalten kann der Kondensator noch kurz geladen sein; vor Umbau Spannung prüfen und nicht mit einem Werkzeug kurzschließen.

Die LEDs werden **nicht** über USB, ESP-Pins oder die Adapterplatine mit ihrem Betriebsstrom versorgt. Ihr Stromzweig führt direkt vom Netzteil über die Sicherung zur Kette.

## 4. Gesamtplan

```text
Steckdose
   │
Mean Well 5 V / 4 A  (außerhalb der Box)
   │ Hohlstecker
Delock 65524
   │
   ├─ PLUS ─ W1 (3-fach) ─┬─ ESP-Anschluss 5V
   │                     └─ F1: 3,15 A ─ W2 (3-fach) ─┬─ LED +5V
   │                                                └─ C1 Plus
   │
   └─ MINUS ─ W3 (5-fach) ─┬─ ESP GND
                          ├─ Pixel Shifter G
                          ├─ LED GND
                          └─ C1 Minus

ESP 3V3 ──────────────── Pixel Shifter V
ESP GPIO4 ───────────── Pixel Shifter DAT
Pixel Shifter D5 ─ W4 ─ R1: 330 Ω ─ W5 ─ LED DIN
```

**C1 = 1000 µF / 16 V.** Er liegt parallel zur LED-Versorgung hinter F1. **R1** liegt ausschließlich in der Datenleitung, möglichst nahe am Eingang der ersten LED. Der Pixel Shifter erhält an **V 3,3 V**, obwohl sein Datenausgang **D5 ein 5-V-Signal** liefert. CLK, C5 und !D5 bleiben frei. Grundlage: [Adafruit-Pinbelegung](https://learn.adafruit.com/adafruit-pixel-shifter/pinouts).

### Klemmenbelegung – jede Verbindung genau einmal

Die Positionsnummern in dieser Tabelle sind eigene Zählhilfen, keine aufgedruckten Herstellernummern. Die Reihenfolge innerhalb einer WAGO ist beliebig.

| Kennung | Klemme | Belegung |
|---|---|---|
| W1 | W222-413-1 | 1: Delock Plus; 2: ESP 5V; 3: Eingang Sicherungshalter F1 |
| W2 | W222-413-1 | 1: Ausgang F1; 2: LED +5V; 3: Kondensator Plus |
| W3 | W222-415-1 | 1: Delock Minus; 2: ESP GND; 3: Shifter G; 4: LED GND; 5: Kondensator Minus |
| W4 | W222-412-1 | 1: Leitung von Shifter D5; 2: erstes Bein von R1 |
| W5 | W222-412-1 | 1: zweites Bein von R1; 2: Leitung zu LED DIN |
| W6–W9 | je W222-412-1 | Jeweils **nur eine** unbenutzte zusätzliche Stromader der Kette isoliert abschließen; zweite Öffnung frei |
| Reserve | 2 × W222-415-1 | Reserve, beispielsweise für eine später geplante zusätzliche Stromeinspeisung |

Die vier Abschlussklemmen W6–W9 setzen voraus, dass die gelieferte Kette an beiden Enden je zwei zusätzliche Stromadern besitzt. Tatsächliche Ausführung prüfen. Unbenutzte Stromadern werden nicht gemeinsam in einer Klemme gesammelt.

### Aderfarben

| Funktion | Eigene Zusatzleitung | Besprochene ALITOVE-Kette |
|---|---|---|
| +5 V | Orange | Rot |
| GND/Minus | Schwarz | Blau |
| Daten | Gelb | Weiß |
| 3,3 V zum Shifter | Orange, an beiden Enden ausdrücklich „3V3“ markieren | entfällt |

Die Farben der Kette gelten laut [ALITOVE-Produktbeschreibung](https://alitove.com/products/alitove-ws2811-12mm-diffused-digital-rgb-led-pixel-module). Vor dem Anschluss mit der tatsächlich gelieferten Kette und ihrer Anleitung abgleichen. Eingang und Belegung niemals allein aus der Steckerform ableiten.

## 5. Vorbereitung vor dem Verkabelungstag

### Schritt A – Lieferumfang und offene Anschlüsse

- [ ] Alle Positionen aus Abschnitt 2 kontrollieren.
- [ ] Netzteil trägt **5 V**, nicht 12 V; LED-Kette ebenfalls ausdrücklich 5 V.
- [ ] ESP hat 44 Pins und die vorgesehene Bauform; richtige Buchsenreihen des Adapters bestimmen.
- [ ] ESP-Pinbelegung mit Adapterbeschriftung vergleichen. Bei Abweichung diese dokumentieren und vor Anschluss lösen.
- [ ] ESP-Adapter und Sicherungshalter samt Anleitung fotografieren; Leiteraufnahme wie in Abschnitt 1 klären.
- [ ] Festhalten: benötigte Abisolierlänge und gegebenenfalls Hülsentyp pro Schraubanschluss: ____________________.
- [ ] Wenn eine Hülse erforderlich ist: passende Länge/Querschnitt und geeignete Crimpzange festlegen. Keine lose aufgesteckte oder mit einer normalen Zange gequetschte Hülse verwenden.

**Bereits geklärt:** WAGO 222 nimmt die vorgesehene Litze direkt auf. Auch Delock 65524 ist für abisolierte Litzen vorgesehen. Adafruit erlaubt beim 6066 massive und mehrdrähtige Leiter von AWG 18–26; 0,75 mm² liegt in diesem Bereich. Dafür ist kein zusätzlicher Hülsensatz vorgesehen. Litzenenden nicht mit Lötzinn verzinnen.

### Schritt B – Software und ESP zunächst separat prüfen

- [ ] ESP ohne externe Verdrahtung per USB mit dem Computer verbinden.
- [ ] Passende Boardkonfiguration für ESP32-S3, 16-MB-Flash und 8-MB-PSRAM einrichten.
- [ ] Testsoftware laden: 50 Pixel, Datenausgang GPIO4, WS2811-Protokoll.
- [ ] Software startet mit ausgeschalteten LEDs; erste Tests verwenden niedrige Helligkeit, beispielsweise 10 %.
- [ ] Als anfängliches Softwarebudget höchstens etwa **2 A geschätzten LED-Strom** vorsehen. Das ist eine Betriebsbegrenzung, kein Ersatz für Verdrahtung und Sicherung.
- [ ] Testfunktionen bereitstellen: alle aus; einzelne LED wählen; Rot/Grün/Blau; langsames Lauflicht; begrenztes Weiß.
- [ ] Weboberfläche lässt sich vom vorgesehenen Handy öffnen.
- [ ] USB nach dem Laden abziehen.

USB-Versorgung und externe Versorgung am 5V-Pin werden bei diesem Board nicht gleichzeitig verwendet. Für spätere USB-Arbeiten: Gesamtsystem stromlos machen, ESP vom externen Aufbau trennen, dann USB anschließen. Am einfachsten nehmen wir ihn dafür aus dem Adapter; vor dem Wiedereinsetzen USB abziehen. Siehe [Espressif-Versorgungsoptionen](https://docs.espressif.com/projects/esp-idf/en/v5.3/esp32s3/hw-reference/esp32s3/user-guide-devkitc-1.html).

## 6. Aufbau am Tisch – vollständig stromlos

### Schritt C – Anordnung und Holzbox vorbereiten

- [ ] ESP-Adapter, Shifter, Klemmen und Sicherungshalter probeweise anordnen; der Deckel darf keine Anschlüsse drücken.
- [ ] Isolierende, schwer entflammbare Montageunterlage und geeignete Abstandshalter auswählen und befestigen. Keine blanke Platinenunterseite direkt auf Holz legen.
- [ ] Schrauben dürfen keine Leiterbahnen oder Bauteile berühren; nur geeignete Montagebohrungen verwenden.
- [ ] Kabeldurchführungen glatt und ohne scheuernde Kanten ausführen.
- [ ] Netzteilzuleitung und LED-Kabel innen gegen Zug sichern; für tragende Zugentlastung nicht ausschließlich auf selbstklebende Sockel vertrauen.
- [ ] ESP-Antenne nicht zwischen Metallteilen einbauen. Keine Verpackungsfolie oder Schaumstoff um die Elektronik stopfen.

Die Holzbox ist die äußere Hülle. Holz ist brennbar und keine elektrische Schutzmaßnahme. Die Platinen und Verbindungen werden darin befestigt, nicht lose abgelegt. Das Netzteil bleibt frei außerhalb der Box; die LEDs bleiben am Baum und werden nicht in Geschenkpapier eingewickelt.

### Schritt D – Kabel vorbereiten

- [ ] Netzteil und USB sind abgezogen.
- [ ] LED-Eingang eindeutig markieren; die durchgehende Kette zwischen den Pixeln zunächst unverändert lassen.
- [ ] Den Eingangsstecker der Kette erst nach bestätigter Belegung abschneiden. Die Adern einzeln trennen; etwas nutzbare Anschlusslänge stehen lassen.
- [ ] Eigene Leitungen passend ablängen. Die Schneidöffnung der Jokari reicht für die 0,75-mm²-Litze; der Knipex ist optional.
- [ ] WAGO-Enden **9–10 mm** abisolieren. Schraub- und Druckklemmen bekommen ihre jeweils eigene vorgegebene Abisolierlänge.
- [ ] Kein Kupferdrähtchen angeschnitten oder abgerissen; keine herausstehenden Einzeldrähte. Beschädigtes Ende neu vorbereiten.
- [ ] Leitungen an beiden Enden mit Funktion beschriften, insbesondere 3V3 gegenüber 5V.

Pro Klemmöffnung wird nur ein Leiter beziehungsweise ein Bauteilbein eingesetzt. Keine zwei losen Adern gemeinsam unter eine Schraube stecken.

### Schritt E – Versorgung und Sicherung

- [ ] Delock Plus und Minus anhand seiner Kennzeichnung identifizieren. Der Netzteilstecker wird erst später gesteckt.
- [ ] Delock Plus → W1, Delock Minus → W3 anschließen.
- [ ] W1 → F1-Eingang und F1-Ausgang → W2 anschließen.
- [ ] Eine **3,15-A-flinke 5×20-mm-Sicherung** einsetzen und den Halter korrekt schließen. Ersatzsicherungen bleiben unverbaut.
- [ ] W1 → bestätigte ESP-Adapterklemme 5V; W3 → bestätigte ESP-GND-Klemme anschließen.
- [ ] W2 → LED-Plus, W3 → LED-GND anschließen.

F1 sitzt nahe der Plusverteilung und schützt den LED-Zweig. Der ESP-Zweig liegt in dieser Planung vor F1; die ganze Anlage ist also nicht durch F1 abgesichert. Die Sicherung ersetzt weder geeignete Leitungen noch feste Kontakte. Ihre Aufschrift bedeutet keine sofortige Abschaltung bei exakt 3,15 A. Bei einem strombegrenzten Netzteil ist außerdem nicht für jeden Fehlerfall ein schnelles Auslösen garantiert.

### Schritt F – Kondensator C1 ohne Löten anschließen

- [ ] Aufdruck **1000 µF / 16 V** prüfen.
- [ ] Minusbein anhand des **Minusstreifens auf dem Gehäuse** identifizieren. Bei einem ungekürzten neuen Elko ist das Plusbein üblicherweise länger; maßgeblich bleibt die Kennzeichnung.
- [ ] W2 und W3 so anordnen, dass beide Beine ohne Zug und ohne Kreuzung hineinpassen. Beine nicht direkt am Gehäuse scharf abknicken.
- [ ] Beinlängen so vorbereiten, dass jeweils 9–10 mm in die WAGO reichen und außen möglichst wenig Metall bleibt.
- [ ] **Plusbein in W2**, **Minusbein in W3** einsetzen; Hebel schließen und vorsichtig auf festen Sitz prüfen.
- [ ] Außen verbleibende blanke Abschnitte einzeln isolieren, ohne Isolierung in die Kontaktzone einzuklemmen. Die Beine dürfen sich nicht berühren.
- [ ] Kondensatorkörper mechanisch halten; seine Beine tragen nicht das Gewicht des Aufbaus. Die Entlastungsmarkierung oben am Elko nicht zukleben oder überbauen.

Die vorhandenen WAGOs reichen dafür aus. Der Kondensator puffert kurze Laständerungen; er ersetzt kein Netzteil und behebt keinen Spannungsabfall über die gesamte Kette. Sein Minusbein und Plusbein gehören niemals in dieselbe Klemme. Der geplante Wert und der Datenwiderstand orientieren sich an den [Adafruit-Aufbauempfehlungen für adressierbare LEDs](https://learn.adafruit.com/adafruit-neopixel-uberguide/best-practices).

### Schritt G – Steuersignal und Widerstand

- [ ] ESP **3V3 → Shifter V** anschließen.
- [ ] **W3 → Shifter G** anschließen.
- [ ] ESP **GPIO4 → Shifter DAT** anschließen.
- [ ] **Shifter D5 → W4** anschließen; nicht !D5 verwenden.
- [ ] 330-Ω-Widerstand zwischen W4 und W5 einklemmen. Er besitzt keine Plus-/Minus-Richtung.
- [ ] **W5 → DIN der ersten LED** anschließen.
- [ ] Widerstand und seine Klemmen nahe der ersten LED beziehungsweise deren Anschlussleitung platzieren; unnötig lange Datenleitungen vermeiden.
- [ ] Blanke Widerstandsbeinchen außerhalb der Klemmen einzeln isolieren und die Anordnung befestigen.
- [ ] CLK, C5 und !D5 am Shifter bleiben unbelegt.
- [ ] Unbenutzte Zusatz-Stromadern der Kette einzeln mit W6–W9 abschließen. Auch sie können später Spannung führen.
- [ ] Ausgangsstecker am anderen Kettenende gegen Kontakt mit Metall sichern; Daten-Ausgang bleibt offen und wird mit nichts verbunden.

## 7. Kontrolle vor dem ersten Einschalten

### Schritt H – Anschlüsse und Multimeter

- [ ] Alle offenen Punkte aus Abschnitt 1, die den elektrischen Anschluss betreffen, sind geklärt und dokumentiert.
- [ ] Jede Verbindung mit Abschnitt 4 abgleichen; Plus, Minus und Daten bleiben getrennt.
- [ ] ESP korrekt ausgerichtet und ohne versetzte Pins im Adapter.
- [ ] Kein 5V-Kabel am ESP-3V3-Anschluss; Shifter V liegt an 3V3.
- [ ] Kondensatorpolung stimmt; Sicherung hat den richtigen Wert.
- [ ] Keine losen Drahtreste, blanken Kontaktbrücken oder herausstehenden Litzen. Vorsichtige Zugprüfung jeder Verbindung.
- [ ] Messleitungen des Multimeters: schwarz in **COM**, rot in **V/Ω**. Für Spannungsmessungen niemals die Strommessbuchse verwenden.

Netzteilspannung vor Anschluss der Elektronik prüfen:

1. Am Delock zunächst nur zwei isolierte Prüfleitungen anschließen und deren Enden getrennt fixieren; noch keine Verbindung zu W1/W3 herstellen.
2. Netzteilstecker in den Delock stecken, Netzteil an der Steckdose anschließen.
3. Multimeter auf Gleichspannung stellen; rot an Plus, schwarz an Minus. Mit ruhigen, getrennten Messspitzen messen: ungefähr **+5 V** erwartet. Bei Minuszeichen oder deutlich abweichendem Wert nicht weiter anschließen.
4. Netzteil ausstecken. Erst danach die geprüften Leitungen mit W1 und W3 verbinden.

- [ ] Gemessene Leerlaufspannung: ______ V; Polarität korrekt.
- [ ] Optionaler Durchgangstest nur stromlos und am ungeladenen Aufbau. Ein kurzzeitiger Ton durch das Laden des Kondensators ist allein kein Kurzschlussnachweis. Ein dauerhaft niederohmiger Pfad zwischen Plus und Minus muss geklärt werden.

Keine Strommessung durch direktes Anlegen des Multimeters an Plus und Minus: Das würde den Ausgang kurzschließen. Für diesen Ablauf benötigen wir zunächst nur Spannungsmessungen.

## 8. Erste Inbetriebnahme und Fehlersuche

### Schritt I – Niedrige Helligkeit

- [ ] Aufbau liegt fixiert auf geeigneter Unterlage; keine Verbindung wird unter Spannung verändert.
- [ ] USB ist abgezogen. Netzteil anschließen; ESP startet mit LEDs aus.
- [ ] Handy verbindet sich, Testseite öffnet sich.
- [ ] Erste LED bei geringer Helligkeit einzeln Rot, Grün und Blau anzeigen lassen.
- [ ] Wenn die Farben vertauscht sind: Farbreihenfolge in der Software korrigieren, nicht Stromkabel tauschen.
- [ ] Lauflicht über alle 50 LEDs testen. Software zählt **0–49**, am Baum können wir **1–50** beschriften.
- [ ] Bei Geruch, ungewöhnlicher Erwärmung, Flackern oder Neustartschleifen ausschalten und Ursache suchen.

Die kleine zusätzliche LED auf dem Pixel Shifter kann das Datensignal mit anzeigen. Sie ist kein zusätzliches Geschenk-Pixel und verschiebt die 50 Kettenadressen nicht.

| Beobachtung | Zuerst prüfen – für Umklemmen ausschalten |
|---|---|
| ESP startet nicht | Netzteilspannung, 5V/GND, Adapterausrichtung |
| ESP läuft, Kette bleibt dunkel | Sicherung, 5 V an W2, gemeinsame Masse, DIN-Ende, GPIO4, Shifter V/DAT/D5 |
| Falsche Farben | RGB-Reihenfolge in der Software |
| Zufälliges Flackern | Lockere Kontakte, gemeinsame Masse, Datenleitung, Versorgung unter Last |
| Hintere LEDs dunkler oder gelblich | Spannungsabfall; Helligkeit reduzieren und Spannung am Kettenende prüfen |
| Sicherung löst aus | Stromlos Ursache suchen; nicht überbrücken und nicht einfach größeren Wert einsetzen |

### Schritt J – Betriebshelligkeit prüfen

- [ ] Helligkeit schrittweise nur bis zum vorgesehenen Betrieb erhöhen; anfängliches Softwarebudget beibehalten.
- [ ] Repräsentative Effekte einschließlich begrenztem Weiß testen. Alle 50 LEDs müssen nicht mit maximalem Weiß betrieben werden.
- [ ] Wenn zugänglich, Spannungen unter Last an W2/W3 und am Kettenende messen, ohne mit den Spitzen Kontakte zu überbrücken.
- [ ] Spannung am Anfang: ______ V; am Ende: ______ V; Testeinstellung: ____________________.
- [ ] Keine auffällige Erwärmung an Kabeln, Klemmen und Adapter; kein Reset während WLAN-Nutzung und Lichtwechseln.

Die Kette ist laut Hersteller mit 15 W, entsprechend etwa 3 A bei 5 V, angegeben. Das 4-A-Netzteil lässt grundsätzlich Reserve für den ESP, aber keine Garantie für beliebige Leitungslängen und Kontaktverluste. Softwarebegrenzung schätzt den LED-Verbrauch; sie misst ihn nicht.

**Falls zusätzliche Einspeisung nötig wird:** zunächst Helligkeit reduzieren. Eine zweite Plus-/Minus-Zuleitung zum Kettenende wird separat geplant, vom selben Netzteil und **hinter derselben LED-Sicherung**. Keine Verbindung von Daten-Ausgang zu Daten-Eingang und kein zweites Netzteil hinzufügen. Die Reserveklemmen und Litzen sind vorhanden; vor Umbau muss die Klemmenbelegung entsprechend aktualisiert werden.

## 9. Am Baum montieren und 24 Geschenke zuordnen

- [ ] Gesamtsystem vor Montage ausstecken.
- [ ] Kette von unten nach oben am Baum führen; keine scharfen Knicke oder Zuglast an Pixelanschlüssen.
- [ ] Geschenke separat befestigen; ihr Gewicht hängt nicht an den LED-Kabeln.
- [ ] Für jedes Geschenk festlegen, welche der 50 LEDs es kennzeichnen. Nicht automatisch Tag 1 = LED 1 annehmen.
- [ ] Unbenutzte LEDs als Dekoration oder ausgeschaltet konfigurieren.
- [ ] Box befestigen und Zugentlastung prüfen; Deckel schließt ohne Druck auf Platinen oder Kabel.

| Tag | Geschenk/Position am Baum | LED-Index/-Indizes in Software (0–49) | Einzeltest bestanden |
|---:|---|---|---|
| 1 | | | [ ] |
| 2 | | | [ ] |
| 3 | | | [ ] |
| 4 | | | [ ] |
| 5 | | | [ ] |
| 6 | | | [ ] |
| 7 | | | [ ] |
| 8 | | | [ ] |
| 9 | | | [ ] |
| 10 | | | [ ] |
| 11 | | | [ ] |
| 12 | | | [ ] |
| 13 | | | [ ] |
| 14 | | | [ ] |
| 15 | | | [ ] |
| 16 | | | [ ] |
| 17 | | | [ ] |
| 18 | | | [ ] |
| 19 | | | [ ] |
| 20 | | | [ ] |
| 21 | | | [ ] |
| 22 | | | [ ] |
| 23 | | | [ ] |
| 24 | | | [ ] |

## 10. Abschlussprüfung und täglicher Betrieb

- [ ] Alle 24 Zuordnungen einzeln getestet; jeweils das richtige Geschenk wird angezeigt.
- [ ] Mindestens ein tatsächliches Spiel durchgespielt: Erfolg → Webanfrage → richtiges Geschenk leuchtet.
- [ ] „Alle LEDs aus“ funktioniert zuverlässig.
- [ ] Mehrfaches Aus-/Einstecken getestet; Webseite und Kette starten nachvollziehbar.
- [ ] Gleichzeitiges Bedienen am Handy und Lichteffekte verursachen keine Neustarts.
- [ ] Mindestens eine Stunde beaufsichtigter Test mit der vorgesehenen Betriebshelligkeit und der endgültigen Boxanordnung; kein Flackern, Geruch oder auffälliger Wärmestau.
- [ ] Fertige Verdrahtung, Polung und Beschriftungen fotografiert.
- [ ] Diese Datei bei tatsächlichen Abweichungen aktualisiert; Softwareversion und LED-Zuordnung gesichert.

**Täglich:** Netzteil einstecken → Webseite öffnen → Tagesaufgabe auswählen → lösen → Geschenk leuchtet. Danach Netzteil ausstecken. Ein Relais ist dafür nicht erforderlich. Vor jedem späteren Umbau wieder Netzteil und USB trennen. Eine ausgefallene Sicherung wird erst nach geklärter Ursache durch denselben Typ ersetzt.

Ergebnis der Aufbauprüfung: ____________________  Datum: ____________________

## 11. Quellen und Nachweise zu den offenen Punkten

- [Espressif ESP32-S3-DevKitC-1: Versorgung und Pinbelegung](https://docs.espressif.com/projects/esp-idf/en/v5.3/esp32s3/hw-reference/esp32s3/user-guide-devkitc-1.html)
- [Smartfactory24: 44-Pin-Adapter, Reihenabstände, Hinweis auf Pinbelegung](https://smartfactory24.de/products/esp32-s3-44pin-terminal-expansion-board-schraubklemmen-breakout-adapter-23mm-25-5mm) – keine ausreichenden Angaben zu konkreten Anschlussklemmen gefunden.
- [Adafruit 6066: zulässige Leiter AWG 18–26, direkte Schraubverbindung](https://www.adafruit.com/product/6066)
- [Adafruit 6066: V, G, DAT und D5](https://learn.adafruit.com/adafruit-pixel-shifter/pinouts)
- [ALITOVE: 50 WS2811, 5 V, 15 W, Aderfarben](https://alitove.com/products/alitove-ws2811-12mm-diffused-digital-rgb-led-pixel-module)
- [Delock 65524: 5,5×2,1-mm-Buchse, Litzenanschluss, maximal 9 A](https://www.delock.de/produkt/65524/merkmale.html)
- [Bulgin-Katalog: FX0385, Seite mit In-Line-Haltern](https://www.bulgin.com/products/pub/media/bulgin/data/FX0.pdf) – Querschnitt bis 1 mm², Schraubanschluss; keine eindeutige Vorgabe zu Aderendhülsen gefunden.
- [WAGO-Datenblatt 222-413](https://datasheet.octopart.com/222-413-WAGO-datasheet-164887231.pdf) – feindrähtige Leiter ab 0,08 mm², Abisolierung 9–10 mm.
- [Jokari Super 4 Pro: Abisolieren und integrierter Seitenschneider](https://jokari.de/produkte/detail/abisolierzange-super-4-pro)
- [Adafruit: Kondensator, Datenwiderstand und Aufbauhinweise](https://learn.adafruit.com/adafruit-neopixel-uberguide/best-practices)

Diese Blaupause beschreibt den geplanten Aufbau. Sie dokumentiert keine bereits durchgeführte Messung oder Prüfung der gelieferten Hardware.
