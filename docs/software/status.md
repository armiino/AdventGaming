# Projektstatus und nächste Schritte

Stand: 30.11.2026. Dies ist die Repository- und Architekturphase, keine neue Designrunde.

## Umgesetzt

- [x] Vorhandenen Adventsreise-PoC nach `AdventGaming` übernommen, ohne sein altes Git-Verzeichnis.
- [x] Architektur und Zuständigkeiten vor der Umsetzung dokumentiert.
- [x] Geschichten, Spielregistry, Kartenlayout und LED-Zuordnung getrennt.
- [x] Karte, Stationsansicht, Spiel-Host und Lichtbedienung modularisiert.
- [x] Typisierte, laufzeitgeprüfte Controller-Schnittstelle; Node-Simulator implementiert Version 1.
- [x] Runden gegen doppelte und verspätete Meldungen abgesichert; Gewinnübertragung wiederholbar.
- [x] Original-2048 samt Lizenz, Revision und minimalem Adapter übernommen; Tag 1 spielbar.
- [x] Hardwarebauplan unverändert übernommen und offene Prüfungen benannt.
- [x] Automatische Prüfungen, reproduzierbare Abhängigkeiten und GitHub-Actions-Workflow angelegt.
- [x] Statischen Export mit Größenbudget und generierter Controllerkonfiguration eingerichtet.

## Noch nicht umgesetzt

- [ ] Neues Design, persönliche Bilder/Texte und endgültige Kartenoptik gemeinsam festlegen.
- [ ] Weitere Spiele auswählen, Lizenzen/Bedienung prüfen und nacheinander integrieren. 23 Tage sind Platzhalter.
- [ ] Firmwareversionen und Boardprofil mit Compile-Test festlegen.
- [ ] ESP-Firmware, LittleFS-Upload und Leistungsbegrenzung implementieren.
- [ ] Tatsächliche Kette, Farbfolge und Geschenkzuordnung prüfen.
- [ ] Handy-Touchtest und realen Hardware-/Dauerbetrieb durchführen.

## Grenzen des ersten PoC

Keine gespeicherten Fortschritte, keine Nutzerkonten, keine synchronisierten Mehrbenutzeransichten. Der Baum hat einen gemeinsamen Zustand und nur eine aktuelle Runde. Ein neues Lichtszenario löscht die Geschenkmarkierung. Die 50-Pixel-Vorschau ist eine Funktionssimulation, keine Strom-/Wärmesimulation. Ein 4-MiB-Webbudget ersetzt keine endgültige Partitionstabelle.

Für die nächsten Arbeitsschritte bleibt dieses Repository die einzige aktive Quelle. Zuerst Gestaltung und kleine Spielauswahl diskutieren; dann jede Änderung einzeln integrieren und prüfen. Ein weiterer Tag mit einem zweiten, anders aufgebauten Spiel ist der nächste sinnvolle Nachweis für die Erweiterbarkeit.

## Prüfprotokoll der Migration

- `npm run check` erfolgreich: strenge Typprüfung, Formatprüfung, **12 Tests**, statischer Export.
- Export: **34 Dateien, 91,1 KiB unkomprimiert**, 28,0 KiB rechnerisch gzip; deutlich unter dem vorläufigen 4-MiB-Budget.
- Browserprüfung am erzeugten Export: Startseite, Tag 1/2, gesperrter Start für Platzhalter, 2048-Start und Richtungstasten, Schließen, Bunt/Weiß und Helligkeitsänderung erfolgreich.
- Schmale Ansicht bei gemessenen 325 CSS-Pixeln: kein horizontaler Seitenüberlauf. Keine erfassten JavaScript-Warnungen oder -Fehler. Dies ist keine Prüfung auf dem tatsächlichen Handy.
- Lokale Dokumentationslinks geprüft; Hardwarebauplan bytegleich mit der übernommenen Fassung.
- GitHub-Actions-Workflow eingerichtet. Ein Lauf auf GitHub ist hier noch nicht als bestanden bestätigt.
- Keine Firmware- oder Hardwareprüfung behauptet.

## Nachschärfung der Serverarchitektur

- [x] Schichtenarchitektur mit Service Layer ausdrücklich festgelegt und gegenüber MVC eingeordnet.
- [x] HTTP-Adapter, statische Auslieferung und Fehlerübersetzung getrennt.
- [x] Anwendungslogik von HTTP-Codes, konkreter Projektkonfiguration und Node-APIs entkoppelt.
- [x] Konfiguration und Session-ID-Erzeugung über Dependency Injection eingebunden.
- [x] Typprüfung auf den gesamten Simulator ausgeweitet; zusätzliche Tests für Serviceaustausch und Fehlerübersetzung ergänzt.

Der Browser und der API-Vertrag bleiben unverändert. Die Firmware ist weiterhin ein offener Implementierungsschritt. `npm run check` ist erfolgreich: vollständige Typ- und Formatprüfung, **15 Tests** und unveränderter Webexport (91,1 KiB). Zusätzlich geprüft: andere Spiel-/LED-Konfiguration über denselben HTTP-Adapter, fachliche Fehlerübersetzung und Behandlung unerwarteter Fehler.
