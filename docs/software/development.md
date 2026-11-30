# Entwickeln, prüfen und exportieren

## Werkzeuge

VS Code ist die gemeinsame IDE. Node 22.14+ innerhalb der Hauptversion 22 und npm reichen für den heutigen PoC. Die empfohlene Prettier-Erweiterung ist optional; CLI-Prüfungen sind maßgeblich. TypeScript prüft JavaScript mit JSDoc strikt, erzeugt aber keine JavaScriptkopien. `types.d.ts` enthält die gemeinsamen Datentypen und wird nicht exportiert.

| Befehl                    | Zweck                                                                |
| ------------------------- | -------------------------------------------------------------------- |
| `npm ci --ignore-scripts` | Exakte Entwicklungsabhängigkeiten aus dem Lockfile installieren      |
| `npm run dev`             | Quellstand mit lokalem Controller-Simulator starten                  |
| `npm run dev:lan`         | Denselben Stand fürs Handy im privaten WLAN bereitstellen            |
| `npm run typecheck`       | Eigene Anwendungsmodule und gesamten Simulator inklusive HTTP prüfen |
| `npm test`                | Node-Verhaltens- und HTTP-Integrationstests                          |
| `npm run format`          | Eigenen Code und Dokumentation formatieren                           |
| `npm run check`           | Typen, Format, Tests und Export zusammen prüfen                      |
| `npm run build`           | `dist/` neu erzeugen und Größe prüfen                                |
| `npm run preview`         | Erzeugten Export mit Simulator testen                                |

`npm run build` ersetzt ausschließlich den generierten Ordner `dist/`. Dateien dort nicht von Hand bearbeiten. Entwicklungswerkzeuge, Tests und Repositorydokumente werden nicht kopiert. Lizenzen innerhalb der Spielordner bleiben enthalten. Die Ausgabe nennt Rohgröße und eine rechnerische gzip-Größe; sie erzeugt noch keine komprimierten Auslieferungsdateien. Das 4-MiB-Budget ist vorläufig, die tatsächliche LittleFS-Partition wird separat festgelegt.

## Prüfstrategie

- Konfiguration: 24 Tage, gültige Spielreferenzen, Kartenpunkte und eindeutige LED-Adressen; Austausch eines Spiels ohne Kartenänderung.
- Nachrichten: korrekter Frame, Ursprung, Spiel, Runde und Version; falsche Meldungen ignorieren.
- Spielrunde: doppelte Starts/Siege, Schließen vor Antwort, erneute Gewinnübertragung nach Fehler, keine verspätete UI-Aktualisierung.
- Controller: kein Geschenk durch Start, aktuelle Runde entscheidet, stale Cancel kann neuere Runde nicht löschen, Rückgaben sind Kopien.
- HTTP: echter Browser-Client gegen lokalen Server, lokale Assets, Pfadgrenzen, Fremd-Origin und Fehlerfälle.
- Schichten: andere Spiel-/LED-Konfiguration in den Service einsetzen und über denselben HTTP-Adapter ansprechen; fachliche und technische Fehler getrennt behandeln.
- 2048: ein echter Merge von 64 + 64 führt genau zu einer Gewinnmeldung; keine simulierte Gewinntaste.
- Memory: 38 Originaltests plus eigene Tests für Optionen, Lebenszyklus, doppelte Meldungen und tatsächliche Paare bis zur LED-Zuordnung. Eigene Memory-Module werden ebenfalls strikt typgeprüft; der unveränderte Fremdkern bleibt separat.

Die automatische Prüfung deckt keine realen Touch-Gesten oder elektrische Eigenschaften ab. Zusätzlich Browsercheck: Startseite, Tag wechseln, Start/Schließen, Lichtmodi, Helligkeit, schmale Ansicht ohne horizontalen Scrollbalken. Auf dem tatsächlichen Handy später Wischen und Bedienbarkeit prüfen.

## Häufige Probleme

- **Seite per Doppelklick geöffnet:** den HTTP-Server starten und dessen Adresse nutzen; `file://` hat keine Controller-API.
- **Port belegt:** anderen laufenden Entwicklungsserver beenden oder `PORT=4174 npm run dev` verwenden.
- **Handy erreicht Seite nicht:** `dev:lan`, gemeinsames WLAN, Rechnerfirewall prüfen. Gastnetz-Isolation kann Verbindungen verhindern.
- **Spiel noch nicht eingebunden:** nur Tag 1 (2048) und Tag 2 (Memory) sind derzeit spielbar; kein Installationsfehler.
- **Runde nicht mehr aktuell:** Serverneustart oder ein anderer Browser hat eine neue Runde angelegt. Spiel schließen und neu starten.
- **Änderung nicht sichtbar:** neu laden; der Quellserver hat kein Browser-Hot-Reload. Bei `preview` erst neu bauen.

## Hardwarephase

Die lokale Node-Simulation wird später durch die Firmware ersetzt. Keine zweite Frontendimplementierung. Erst [Firmwarevorbereitung](../../firmware/README.md), dann [Hardwarecheckliste](../hardware/elektronik-bauplan.md). Die Programmierschnittstelle bleibt [Version 1](controller-api.md).

## Zweispieler-Prüfung

`tests/rooms.test.mjs` prüft den Room Service, verlorene Antworten und zwei echte HTTP-Clients. `tests/memory.test.mjs` prüft Duellregeln, Botwissen, Zugrecht, Ergebnisse, Lebenszyklus und Moduswechsel; `tests/memory-upstream.test.mjs` erhält die 38 Originaltests.

Browsercheck: Gastgeber startet Tag 2, Gast tritt über Einladung bei (kein neuer Tagesstart), Zug auf beiden Seiten vergleichen, Fehlversuch/Zugwechsel, Punkte, Sieg und Geschenk, Verlassen und Codebeitritt prüfen. Computermodus separat bis zum Ende spielen. Für echte Geräte `npm run dev:lan` und die LAN-Adresse nutzen; Displaysperre und WLAN-Unterbrechung zusätzlich prüfen. Vollständiges Neuladen beginnt bewusst eine neue Sitzung. [Bedienung](multiplayer.md).
