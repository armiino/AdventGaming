# Architektur und Techstack

Status: beschlossen für den ersten Repository-PoC am 30.11.2026. Umsetzung und Prüfergebnisse stehen in [Status](status.md).

## Ziel und Grenzen

24 persönliche Adventsstationen, austauschbare Browser-Spiele, eine unabhängig gestaltbare Karte und 50 LEDs an einem ESP32-S3 N16R8. Die erste Migration enthielt 2048; inzwischen ist Memory als zweites Spiel hinzugefügt. 22 Stationen bleiben offen. Neue Spiele werden einzeln aufgenommen und geprüft. Die echte ESP-Firmware ist noch nicht implementiert.

## Entscheidungen vor der Umsetzung

- **VS Code** als gemeinsame IDE für Browser-Code und später Firmware; Rider kann die Webdateien ebenfalls bearbeiten.
- **HTML, CSS und JavaScript-ES-Module**, mit JSDoc und strenger TypeScript-Prüfung des eigenen Anwendungscodes. Kein Laufzeitframework nötig. Der Browser erhält direkt ausführbare Dateien.
- **Node.js 22** nur als Entwicklungsumgebung: HTTP-Simulator, Tests, Export. Kein Node.js auf dem ESP.
- **Bestehende Spiele lokal einbinden**, jeweils in einem iframe und mit einem kleinen Adapter. Herkunft und Lizenz dokumentieren; keine Laufzeit-CDNs. Phaser bleibt für einzelne Spiele möglich, wird aber nicht pauschal zur Voraussetzung der Reise.
- **HTTP/JSON-Vertrag Version 1** zwischen Browser und Controller. Der Simulator implementiert ihn zuerst; die Firmware später. Nur der Controller ordnet einem erfolgreichen Tag LEDs zu.
- **ESP-Firmware geplant:** C++ mit Arduino-ESP32, WLAN, WebServer, LittleFS und einem WS2811-fähigen LED-Treiber. Boardprofil, Framework-/Treiber-Version und Partitionstabelle erst nach gesondertem Kompatibilitäts- und Compile-Test festschreiben; Details in [firmware/README](../../firmware/README.md).
- **Tests mit Node Test Runner**, Formatierung mit Prettier, reproduzierbare Dev-Abhängigkeiten über package-lock.json, dieselben Prüfungen lokal und in GitHub Actions.

## Verwendete Patterns: Schichtenarchitektur, Service Layer und Dependency Injection

Dies ist eine **schlanke Schichtenarchitektur mit Service Layer**, kein vollständiges MVC-Framework und keine behauptete vollständige Clean-Architecture-/Hexagonal-Implementierung. Die Weboberfläche ist zusätzlich nach Funktionsbereichen gegliedert.

**MVC** trennt Model, View und Controller innerhalb der Benutzerinteraktion. Diese Verantwortlichkeiten sind auch für uns nützlich; ein zusätzliches MVC-Gerüst ist jedoch nicht erforderlich. Unser Server liefert statische Browserdateien und eine JSON-API, keine serverseitig erzeugten Seitenansichten. Der passende Schwerpunkt für den Server ist deshalb die Trennung von Transport und Anwendungsregeln.

| Baustein               | Pattern / Aufgabe                                                | Konkreter Ort                                      |
| ---------------------- | ---------------------------------------------------------------- | -------------------------------------------------- |
| HTTP-Adapter           | Anfragen lesen, Operation aufrufen, JSON/Statuscodes ausgeben    | `simulator/http/api-handler.mjs`                   |
| Application Service    | Lichtzustand, Spielrunde, gültiger Sieg und Geschenkzuordnung    | `simulator/application/controller-service.mjs`     |
| Statische Auslieferung | Browserdateien mit korrekten Dateitypen ausliefern               | `simulator/http/static-files.mjs`                  |
| Fehlerübersetzung      | Fachliche Fehler wie `STALE_SESSION` auf HTTP 409 abbilden       | `simulator/http/errors.mjs`                        |
| Composition Root       | Konfiguration prüfen und konkrete Abhängigkeiten zusammenstecken | `simulator/controller.mjs`, `simulator/server.mjs` |
| Browser-Ansichten      | Karte, Station und Lichtvorschau darstellen                      | `web/src/features/`                                |
| Browser-API-Client     | HTTP und Antwortprüfung an einer Stelle                          | `web/src/services/controller-client.js`            |

Der Application Service importiert keine HTTP-/Dateisystemfunktionen, keine Kartenansicht und keine konkrete Projektkonfiguration. Stationsdaten, LED-Zuordnung und Erzeugung von Runden-IDs werden als Funktionsargumente übergeben: **Dependency Injection ohne Container oder zusätzliche Bibliothek**. Das ermöglicht Tests mit anderer Spiel- und LED-Konfiguration, ohne einen Browser oder Server zu starten.

Die Anwendungslogik liefert fachliche Ergebnisse und Fehlercodes. Nur der HTTP-Adapter kennt deren HTTP-Darstellung. Der Server kann seinerseits eine andere Serviceinstanz erhalten; der Integrationstest prüft diesen Austausch über den echten Browser-Client. Fachregeln werden nicht in den Routen dupliziert.

Der Simulator hält Zustand im Arbeitsspeicher des Service. Eine Datenbank und damit ein Repository-Pattern sind derzeit nicht nötig. Die spätere C++-Firmware übernimmt dieselben Verantwortlichkeiten und den API-Vertrag; sie führt nicht den JavaScript-Service auf dem ESP aus. Der tatsächliche LED-Treiber wird dort gekapselt, sobald Hardwareansteuerung implementiert wird.

```mermaid
flowchart TD
  Browser[Browser-API-Client] --> HTTP[HTTP-Adapter]
  HTTP --> Service[Application Service]
  Service --> State[Runden- und Lichtzustand im RAM]
  Composition[Composition Root] -. Konfiguration und ID-Funktion .-> Service
  Composition -. Serviceinstanz .-> HTTP
```

Praktische Regel: Eine neue Route darf kein Wissen über konkrete LEDs enthalten; eine neue Spielregel darf keinen HTTP-Statuscode setzen. Änderungen an Karte und UI gehören nicht in die Serverlogik. Die vollständige Simulatorseite wird nun ebenfalls streng typgeprüft.

Grundlagen: [Service Layer](https://martinfowler.com/eaaCatalog/serviceLayer.html) und [Model View Controller](https://martinfowler.com/eaaCatalog/modelViewController.html), Martin Fowlers Pattern-Katalog. Das Pattern wird hier bewusst auf den kleinen Umfang des Projekts zugeschnitten.

## Verantwortlichkeiten

| Ort                      | Verantwortung                                            | Darf nicht                      |
| ------------------------ | -------------------------------------------------------- | ------------------------------- |
| web/content              | Texte, Spielezuordnung, Kartenkoordinaten, LED-Zuordnung | DOM oder Netzwerk aufrufen      |
| web/src/domain           | Datum und Konfigurationsregeln                           | Browser oder HTTP benötigen     |
| web/src/contracts        | Datentypen und Prüfung externer Nachrichten              | DOM verändern                   |
| web/src/services         | Controller über HTTP ansprechen                          | Karten oder Spiele kennen       |
| web/src/features/journey | Karte und Stationsdarstellung                            | LEDs ansteuern                  |
| web/src/features/games   | Runde, iframe und Gewinnübergabe                         | Spielregeln implementieren      |
| web/src/features/lights  | Lichtbedienung und Vorschau                              | Einen Sieg erfinden             |
| web/src/app.js           | Module verbinden und Tagesauswahl koordinieren           | Einzelne Spiele fest verdrahten |
| web/games                | Fremdspiele samt lokalem Adapter                         | Andere Spiele voraussetzen      |
| simulator                | HTTP und flüchtiger Controllerzustand                    | Teil des ESP-Webexports werden  |
| firmware                 | Spätere echte Controllerimplementierung                  | Browser-Spiele ausführen        |

Abhängigkeiten gehen von Ansichten/Controller zu Verträgen und Daten, nicht umgekehrt. Kein Service-Locator, keine globale App-Variable, kein zusätzliches Monorepo-Werkzeug. Funktionen und kleine Module genügen.

## Ablauf

```mermaid
flowchart LR
  Content[Inhalte und Kartenlayout] --> Journey[Karte und Station]
  Journey --> Host[Spiel-Host]
  Host --> Game[Lokales Spiel im iframe]
  Game -->|geprüfte Gewinnmeldung| Host
  Host --> Client[Controller-Client]
  Lights[Lichtbedienung] --> Client
  Client -->|gleiche HTTP-API| Simulator[Node-Simulator heute]
  Client -->|gleiche HTTP-API| ESP[ESP-Firmware später]
  ESP --> LEDs[50 LEDs]
```

Das Datum stammt vom Handy. Frühere Tage sind manuell wählbar. Es gibt keine Speicherung des Spielfortschritts. Eine laufende Runde bindet Tag und Spiel beim Start; spätere Kartenauswahl kann sie nicht umdeuten. Doppelte Gewinnmeldungen werden abgefangen. Ein Verbindungsfehler lässt die Gewinnübertragung wiederholen. Das Spiel selbst entscheidet über seinen Erfolg; dies ist kein manipulationssicheres Wettbewerbssystem.

## Hardware-Kompatibilität und Speicher

Spiele laufen im Handy-Browser. Der ESP liefert Dateien und verarbeitet kleine Steuerbefehle. Der Webexport hat vorläufig ein **4-MiB-Budget**, nicht 16 MiB: Firmware, Dateisystem und ggf. spätere OTA-Partitionen teilen den Flash. PSRAM ist kein zusätzlicher Dateispeicher. Bilder/Spiele vor Aufnahme vermessen.

Das PlatformIO-Standardprofil `esp32-s3-devkitc-1` beschreibt N8, nicht automatisch unser N16R8. Deshalb kein vermeintlich fertiges Flash-Kommando ohne passende Konfiguration. Der heutige Simulator kann weder elektrische Verdrahtung noch Stromgrenzen oder WS2811-Timing bestätigen.

## Quellen

Geprüft am 30.11.2026:

- [TypeScript: checkJs](https://www.typescriptlang.org/tsconfig/checkJs.html)
- [ESP32-S3-DevKitC-1 Varianten](https://documentation.espressif.com/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html)
- [PlatformIO: Standardprofil N8](https://docs.platformio.org/en/latest/boards/espressif32/esp32-s3-devkitc-1.html)
- [Node Test Runner](https://nodejs.org/docs/latest-v22.x/api/test.html)
- [Original-2048 und Herkunft](../../THIRD_PARTY.md)

## Memory-Duell und wiederverwendbarer Raumtransport

Memory besitzt eine eigene synchrone Duellregel-Schicht und getrennte Ansichten, Botstrategie und Rundensteuerung. Bei zwei Personen bleibt die einladende Browserseite die Spielautorität. Der Server vermittelt über einen unabhängigen Room Service öffentliche Ansichten und Aktionen. Die LED-Anwendungsregeln bleiben im bisherigen Controller Service.

Der Transport verwendet derzeit serielles HTTP-Polling; für diese abwechselnden Züge werden keine zusätzlichen Bibliotheken benötigt. Gastaktionen tragen Reihenfolge und Spielstandversion. Der Gast erhält keine verdeckten Kartenwerte. Nur ein Host-Sieg erzeugt die vorhandene Gewinnmeldung. [Modulübersicht und Abwägung](multiplayer.md), [Raumvertrag](room-api.md).

Diese Erweiterung ist kein allgemeiner automatischer Mehrspielermodus für beliebige Fremdspiele. Andere Spiele können die Verbindung wiederverwenden, brauchen aber passende Regeln und öffentliche Zustandsansichten. Auf dem ESP wird später nur der Raum-Service portiert; die JavaScript-Spielregeln bleiben auf dem Handy.
