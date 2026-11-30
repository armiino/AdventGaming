# Memory: Auswahl, Codeprüfung und Integration

Stand: 30.11.2026. Tag 2 ist mit sechs Paaren spielbar, inzwischen als Duell gegen Computer oder eine zweite Person. Der Sieg markiert Geschenk 2; aktuell sind das die Pixelindizes `[2, 3]`, in der Oberfläche LEDs 3 und 4.

## Auswahl

| Kandidat                                                      | Geprüfte Revision                          | Entscheidung                                                                                                                                                                                          |
| ------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [sen-ltd/memory-game](https://github.com/sen-ltd/memory-game) | `7be6a32f0913c5325208e33fb059b4061fb03704` | Gewählt: kleine, DOM-unabhängige Spiellogik, Fisher-Yates-Mischung, 38 vorhandene Tests, keine Laufzeitabhängigkeiten, MIT.                                                                           |
| [taniarascia/memory](https://github.com/taniarascia/memory)   | `4c991ddb6b7db2f72945b09d9c8e82af6356482b` | Nicht gewählt: DOM-gekoppelte Tutorial-Logik, verzerrte Mischung mit `sort(() => 0.5 - Math.random())`, kein ausdrückliches Gesamtgewinnereignis, Mario-Grafiken mit gesondert zu klärender Herkunft. |

Das ausgewählte Repository ist klein und wenig verbreitet. Die Entscheidung beruht auf überschaubarem Code und konkreten Tests, nicht auf behaupteter Popularität oder einer umfassenden Sicherheitszertifizierung. Es wird keine npm-Abhängigkeit hinzugefügt: Der geprüfte Kern wird lokal mit fester Revision übernommen.

## Prüfumfang und Befunde

Vollständig gelesen: Originalkern `src/memory.js`, Oberfläche `src/main.js`, `src/i18n.js`, Originaltests `tests/memory.test.js` und Lizenz. Beim Vergleichskandidaten wurden Hauptskript und Lizenz betrachtet. Die Originaltests wurden vor der Übernahme ausgeführt.

| Befund                                                                                                    | Behandlung bei uns                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Der Kern prüft Paarzahlen nicht ausreichend; null Paare wären sofort gewonnen.                            | URL-Optionen erlauben nur 4, 6 oder 8 Paare, Standard 6. Der Rundenkonstruktor prüft ebenfalls; ungültige URL-Werte fallen auf die Voreinstellung zurück.           |
| Die Originaloberfläche bricht ausstehende Timer beim Neustart nicht ab.                                   | Eigene Rundenverwaltung bricht Timer ab und prüft zusätzlich die Rundengeneration, auch bei schon wartenden Rückrufen.                                              |
| Originaloberfläche ersetzt Karten nach jeder Aktion und verliert damit Tastaturfokus.                     | Stabile native Buttons, sichtbarer Fokus, verständliche Kartenbeschriftung und Tastaturbedienung.                                                                   |
| Originaloberfläche speichert Bestwerte lokal.                                                             | Nicht übernommen. Kein absichtlich gespeicherter Fortschritt.                                                                                                       |
| Alphabet-Motive enthalten ähnlich aussehende Zeichen; Zeitberechnung hat einen Null-Zeitstempel-Randfall. | Nur Emoji-/Zahlenmotive aktiviert; keine Zeitanzeige und keine Verwendung von `getElapsed`. Diese Funktionen bleiben lediglich Bestandteil des unveränderten Kerns. |

Der übernommene Kern importiert keine Abhängigkeiten und verwendet weder Netzwerk, DOM, Speicherung noch dynamische Codeauswertung. Die Oberfläche setzt Texte über `textContent`. Der gemeinsame Spiel-Host prüft Ursprung, Frame, Spiel-ID, Version und Session der Gewinnmeldung. Spiele gleicher Herkunft sind trotzdem keine Sicherheits-Sandbox; jede neue Fremdquelle muss erneut geprüft werden.

## Zuständigkeiten und Anpassung

- `vendor/memory.js`: unveränderter Fremdcode für Mischen, Aufdecken, Paarprüfung und Spielzustand.
- `memory-duel.js`, `duel-controller.js`, `memory-bot.js`, `memory-session.js`: Duellregeln, Lebenszyklus, Gegner und Zusammensetzung mit dem Raumtransport. Diese ersetzen den früheren Einzelspieler-Lebenszyklus `memory-round.js`; [aktuelle Modulübersicht](multiplayer.md).
- `memory-view.js`: Darstellung und Eingaben; kennt keine LEDs oder API.
- `integration.js`: begrenzte Optionen und genau eine Gewinnmeldung je übergeordneter Session.
- `advent-adapter.js`: verbindet die Bausteine mit der Seite.
- `web/content/stations.js`: Tag, Geschichte, Ziel und `options: { pairs: 6, theme: 'emoji' }`.

Unterstützt: `pairs` 4/6/8 und `theme` `emoji`/`numbers`. Zieltext bei geänderter Paarzahl ebenfalls anpassen. Eigene Fotos sind noch keine Konfigurationsoption; dafür wird später gezielt die Motivauswahl und Darstellung erweitert. Karte, allgemeiner Spiel-Host, Controller-API und Lichtsteuerung benötigten für Memory keine Änderungen.

## Nachweise der ursprünglichen Einzelspieler-Integration

- 38 übernommene Originaltests, 8 zusätzliche Memory-Tests und 15 bestehende Projekttests: insgesamt 61 bestanden.
- Eigene Tests prüfen unter anderem Doppel-/Drittklicks, Neustart mit altem Timer, Abbruch, Optionsgrenzen, unveränderten Fremdkern und echte Paare bis zur Geschenkmarkierung im Simulator.
- Browser: tatsächlich alle sechs Paare aufgedeckt und gelöst; Gewinnpanel und genau zwei markierte LEDs für Geschenk 2 bestätigt. Anschließender Wechsel auf Bunt hebt die Geschenkmarkierung auf.
- Neustart während einer Paarprüfung und Bedienung per Enter geprüft. Schmale Ansicht bei gemessenen 312 CSS-Pixeln (Spielinhalt 287 Pixel) ohne horizontalen Überlauf; Desktopansicht ebenfalls geprüft.
- Keine erfassten Browserwarnungen oder -fehler. Prüfung am gebauten Export, nicht nur am Quellserver.
- Tatsächlicher Handy-Touchtest und ESP-/LED-Hardwaretest bleiben offen. Die Simulation bestätigt keine elektrische Funktion.

Herkunft, exakte Revision und Lizenz: [Drittquellen](../../THIRD_PARTY.md).

Die aktuelle Duellprüfung und verbleibenden Aufgaben sind unter [Memory: Computergegner und zwei Handys](multiplayer.md) sowie im [Projektstatus](status.md) dokumentiert. Der Fremdkern und seine 38 Tests blieben unverändert; eigene Tests wurden auf die Duellregeln umgestellt und erweitert.
