# ESP32-Firmware · Vorbereitung

**Noch keine Firmware implementiert, kompiliert oder auf Hardware getestet.** Dieses Verzeichnis ist der feste Ort dafür. Der aktuelle PoC läuft vollständig mit `simulator/`.

## Geplanter Stack

VS Code und PlatformIO, C++ mit Arduino-ESP32. WLAN, HTTP-Dateiauslieferung/API mit WebServer, LittleFS für den Webexport, FastLED als geplanter WS2811-Treiber. Die konkrete Kombination aus PlatformIO-Plattform, Arduino-Core und FastLED-Version wird vor Beginn in einem minimalen Compile-Test bestätigt und dann festgeschrieben. Falls die gewünschte Core-Version im gewählten PlatformIO-Stack nicht passt, den offiziellen Arduino-Core mit Arduino CLI als begründete Alternative prüfen; nicht beide Systeme vorsorglich parallel einrichten.

## Boardprüfung

Bestellt/geplant ist ESP32-S3-DevKitC-1 **N16R8**, nicht das voreingestellte N8-Profil. Vor einer uploadfähigen Konfiguration den Aufdruck des gelieferten Moduls abgleichen: 16 MB Flash, 8 MB PSRAM, Speichermodus, USB-Modus, Pins und Partitionslayout. Das Standardprofil `esp32-s3-devkitc-1` allein reicht nicht als Nachweis. Keine Konfiguration mit geratenen Speicherparametern ins Repository aufnehmen.

## Umsetzung in dieser Reihenfolge

1. Minimale Firmware mit serieller Ausgabe bauen; Boarderkennung und Speichergrößen prüfen.
2. WLAN und HTTP zunächst ohne LED-Stromversorgung testen. Zugangsdaten lokal halten; später `include/secrets.example.h` ohne echte Werte anlegen, echtes `secrets.h` ist ignoriert.
3. LittleFS-Partition passend zu gemessener Webgröße wählen. Zunächst ohne OTA; Flashbedarf und Reserven dokumentieren.
4. Inhalt von `dist/` ausliefern, inklusive `.js` als JavaScript-MIME-Typ. Kein Node-Code auf das Board kopieren. Der heutige Build ist noch kein LittleFS-Image oder Uploadbefehl.
5. `controller-config.json` laden/validieren. Runden- und Lichtverhalten aus dem [API-Vertrag](../docs/software/controller-api.md) implementieren. `simulated: false` setzen.
6. LED-Ausgabe hinzufügen: 50 WS2811-Pixel, geplanter GPIO4, Farbreihenfolge am tatsächlichen Produkt prüfen. Nicht blockierende Animationen, damit der Webserver weiter reagiert.
7. Einen konservativen globalen Leistungsrahmen erzwingen, einschließlich Geschenkmarkierung; Grenzwert aus Kette, Netzteil und Verdrahtung festlegen. Nach Neustart Licht aus. Browserwerte dürfen den Grenzwert nicht umgehen.
8. [Elektronikbauplan](../docs/hardware/elektronik-bauplan.md) abarbeiten. Insbesondere die dort beschriebene Trennung externer ESP-Versorgung und USB beachten.
9. API-Tests gegen Hardware ergänzen, Gesamtablauf am Handy und längeren realen Betrieb prüfen. Erst danach als hardwarebereit kennzeichnen.

Die Firmware folgt derselben Schichtenarchitektur wie der Simulator: HTTP-Handler übersetzen Anfragen, die Anwendungslogik verwaltet Runden und Lichtregeln, ein LED-Treiber kapselt die physische Ausgabe. HTTP-Statuscodes bleiben bei den Handlern. C++ implementiert diese Trennung eigenständig; der JavaScript-Service wird nicht auf dem ESP ausgeführt.

Die Firmware enthält später vier klar erkennbare Verantwortlichkeiten: Konfiguration, HTTP-Endpunkte, Spielrundenstatus und LED-Ausgabe. Eine konkrete Dateistruktur entsteht mit der Implementierung; leere Klassen oder Scheinfunktionen sind dafür nicht nötig.

## Primärquellen

Stand der Recherche: 30.11.2026.

- [Espressif: Boardvarianten](https://documentation.espressif.com/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html)
- [PlatformIO: N8-Standardprofil](https://docs.platformio.org/en/latest/boards/espressif32/esp32-s3-devkitc-1.html)
- [Espressif: WebServer](https://github.com/espressif/arduino-esp32/tree/master/libraries/WebServer)
- [Espressif: LittleFS](https://github.com/espressif/arduino-esp32/tree/master/libraries/LittleFS)
- [FastLED: Originalrepository](https://github.com/FastLED/FastLED)

## Ergänzung für Memory zu zweit

Für Netzwerkduelle zusätzlich die [Raum-API](../docs/software/room-api.md) implementieren: zwei Teilnehmer, zeitlich begrenzter Raum, öffentliche Ansicht, eine offene Gastaktion, Versions-/Aktionsbestätigungen und Anwesenheit. Die Spielregeln und der Bot bleiben im Browser; sie werden nicht in C++ dupliziert. Speichergrenzen, HTTP-Polling mit zwei Handys und gleichzeitige LED-Ausgabe auf dem echten Board messen. Die heutige Implementierung befindet sich ausschließlich im Node-Simulator. Die ursprüngliche Licht-/Gewinn-API allein ermöglicht noch kein Netzwerkduell.
