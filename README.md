# AdventGaming · Eine kleine Adventsreise

Eine persönliche Adventsreise mit 24 Stationen, Browser-Spielen und einem echten Baum mit 50 adressierbaren LEDs. Die Spiele laufen auf dem Handy. Ein ESP32-S3 soll die Webseite ausliefern und nach einem Sieg das zugehörige Geschenk beleuchten.

**Aktueller Stand:** lauffähiger PoC ohne ESP, zwei spielbare Stationen (2048 und Memory), 22 bewusst offene Stationen, Memory gegen Computer oder zweite Person im WLAN, austauschbare Karte, manuelle Tageswahl, Lichtsteuerung und Controller-Simulation. Noch keine einsatzfähige Firmware oder elektrisch geprüfte Anlage. [Status und nächste Schritte](docs/software/status.md).

## In fünf Minuten starten

Voraussetzung: Node.js **22.14 oder neuer innerhalb Version 22** und npm. Empfohlen: **VS Code**, dieses Repository als Ordner öffnen oder `AdventGaming.code-workspace` verwenden. Rider funktioniert ebenfalls für die Webdateien; die gemeinsame Anleitung orientiert sich an VS Code.

```sh
npm ci --ignore-scripts
npm run dev
```

Die ausgegebene lokale Adresse öffnen, normalerweise **http://localhost:4173**. Kein ESP und kein Konto erforderlich. `Ctrl+C` beendet den Server. Nach Webdatei-Änderungen den Browser neu laden; Node startet bei importierten Server-/Konfigurationsänderungen neu und setzt dabei den Simulatorzustand zurück.

Für das Handy: `npm run dev:lan`, Handy und Rechner im selben privaten WLAN, dann die ausgegebene LAN-Adresse öffnen. `localhost` auf dem Handy wäre das Handy selbst. Auf dem Rechner gegebenenfalls den lokalen Netzwerkzugriff erlauben. Kein Router-Portforwarding einrichten.

## Was liegt wo?

```text
AdventGaming/
├── web/                    Alles, was später der Handy-Browser lädt
│   ├── content/            Geschichten, Spielauswahl, Kartenpunkte, LED-Zuordnung
│   ├── src/
│   │   ├── app.js          Verbindet die Module
│   │   ├── features/       journey/, games/, lights/: die drei Funktionsbereiche
│   │   ├── services/       HTTP-Verbindung zum Controller
│   │   ├── contracts/      Gemeinsame Datentypen und Nachrichtenprüfung
│   │   ├── domain/         Datum und Konfigurationsregeln
│   │   └── ui/             Kleine DOM-Helfer
│   ├── games/              Lokale Spiele, Adapter und Original-Lizenzen
│   ├── index.html          Seitenstruktur
│   └── app.css             Gestaltung der Reise
├── simulator/              Ersatz für den ESP während der Entwicklung
│   ├── application/        Spielrunden und Lichtregeln ohne HTTP-Abhängigkeit
│   └── http/               API-Adapter, Fehlerübersetzung und Dateiauslieferung
├── firmware/               Dokumentierter Einstieg für die kommende ESP-Firmware
├── scripts/                Export für das spätere ESP-Dateisystem
├── tests/                  Verhalten, Schnittstellen und Original-Spiel testen
├── docs/
│   ├── hardware/           Bestehender Elektronikbauplan und offene Prüfungen
│   └── software/           Architektur, API, Erweiterungsanleitungen und Status
└── .github/workflows/      Automatische Repository-Prüfung
```

`dist/` und `node_modules/` werden erzeugt und gehören nicht ins Git-Repository. Nur der Inhalt von `dist/` ist als späterer Web-/Konfigurationsexport gedacht. Node und Entwicklungswerkzeuge laufen **nicht** auf dem ESP.

## Häufige Aufgaben

| Ich möchte …                             | Hier beginnen                                                                                                    |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Texte oder Tagesziel ändern              | `web/content/stations.js`                                                                                        |
| Die Landkarte umgestalten                | `web/content/map.js`, [Kartenanleitung](docs/software/customization.md)                                          |
| Ein Spiel austauschen                    | `web/content/games.js`, [Spieleintegration](docs/software/games.md)                                              |
| Die LEDs einem anderen Geschenk zuordnen | `web/content/hardware.js`, anschließend Export neu bauen                                                         |
| Controller-Verhalten verstehen           | [API-Vertrag](docs/software/controller-api.md), `simulator/application/controller-service.mjs`                   |
| Verdrahten                               | [Elektronikbauplan](docs/hardware/elektronik-bauplan.md) und [offene Hardwareprüfungen](docs/hardware/README.md) |
| Am Projekt mitarbeiten                   | [CONTRIBUTING](CONTRIBUTING.md), [Architektur](docs/software/architecture.md)                                    |

## Architekturpattern

Schlanke **Schichtenarchitektur mit Service Layer und Dependency Injection**: HTTP-Verarbeitung und Anwendungsregeln sind getrennt. Die konkrete Konfiguration wird beim Start übergeben. Die Browserseite ist zusätzlich nach Karte, Spielen und Lichtbedienung gegliedert. Ein vollständiges MVC-Framework ist für die statische Webseite mit JSON-API nicht nötig. [Begründung und Modulgrenzen](docs/software/architecture.md).

## Verbindliche Prüfungen

```sh
npm run check
```

Prüft eigene Anwendungstypen, Formatierung, Verhalten und den statischen Export einschließlich eines vorläufigen 4-MiB-Budgets. Zum Formatieren `npm run format`. Zum Testen des erzeugten Exports `npm run preview` nach einem erfolgreichen Build. Vorschau und Entwicklung jeweils einzeln betreiben oder `PORT=4174 npm run preview` verwenden.

Der Browser nutzt HTML/CSS/JavaScript-Module. TypeScript prüft den mit JSDoc beschriebenen Code, ohne einen weiteren Laufzeit-Layer zu erzeugen. Fremdspielcode bleibt separat; dessen Originalformat wird erhalten. Abhängigkeiten dienen ausschließlich der Entwicklung und sind exakt festgeschrieben. Details: [Architekturentscheidungen](docs/software/architecture.md).

## Projektstand und Herkunft

Dieses Repository ist ab jetzt der verbindliche Arbeitsort. Der frühere `adventsreise`-PoC wurde übernommen und modularisiert; seine bisherige Optik bleibt Grundlage der nächsten Designrunde. Das Hardwaredokument wurde unverändert übernommen und wird künftig hier gepflegt. Die alte Arbeitskopie wurde nicht gelöscht und soll nicht parallel weiterentwickelt werden.

Keine gespeicherten Fortschritte, keine Cloud und keine nachgeladenen Spiele-CDNs. Beim Start des Simulators ist das Licht aus. Ein Spielstart aktiviert kein Geschenk; erst die Gewinnmeldung tut das. Nach einer neuen Lichteinstellung wird die Geschenkmarkierung aufgehoben. Aktuell gilt ein gemeinsamer Baumzustand und eine aktive Runde, auch wenn mehrere Browser geöffnet sind.

[Dokumentationsübersicht](docs/README.md) · [Lizenzen und Änderungen an den Originalspielen](THIRD_PARTY.md) · [Memory-Codeprüfung](docs/software/memory-review.md)

## Memory spielen

Tag 2 → Spiel starten → **Gegen den Computer** oder **Zweite Person einladen**. Für zwei Handys `npm run dev:lan` verwenden und auf beiden die ausgegebene LAN-Adresse öffnen. Die zweite Person tritt über den Einladungslink oder **Einer Memory-Runde beitreten** auf der Startseite bei, ohne eine neue Tagesaufgabe zu starten.

Nur der Sieg der einladenden Person löst das Geschenk aus. Kurze Verbindungsabbrüche pausieren die Partie; vollständiges Neuladen erfordert eine neue Einladung. [Bedienung, Architektur und Grenzen](docs/software/multiplayer.md). Eigene Memory-Bilder bleiben ein Todo.
