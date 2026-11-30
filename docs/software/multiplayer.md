# Memory: Computergegner und zwei Handys

Stand: 30.11.2026. Beide Modi sind im lokalen PoC implementiert. Die ESP-Firmware und der Test auf zwei tatsächlichen Handys stehen noch aus.

## Spielen

**Gegen den Computer:** Reise öffnen → Tag 2 → Spiel starten → Gegen den Computer. Gefundene Paare geben einen Punkt und einen weiteren Zug. Bei einem Fehlversuch wechselt der Zug. Nach allen Paaren gewinnt die höhere Punktzahl. Bei Unentschieden gibt es eine Wiederholung.

**Zu zweit im WLAN:**

1. Auf dem Rechner `npm run dev:lan` starten. Beide Handys und der Rechner sind im selben privaten WLAN; der Rechner bleibt an.
2. Auf dem ersten Handy die ausgegebene LAN-Adresse öffnen, beispielsweise `http://192.168.1.20:4173`. `localhost` wäre auf jedem Handy das jeweilige Handy selbst.
3. Tag 2 → Spiel starten → Zweite Person einladen.
4. Auf dem zweiten Handy den Einladungslink öffnen. Alternativ dieselbe Reise öffnen, **Einer Memory-Runde beitreten** wählen und den achtstelligen Raumcode eingeben. Auf dem zweiten Handy keine neue Tagesaufgabe starten: Das würde die gemeinsame Controller-Runde ersetzen.
5. Beide sehen denselben Spielstand; nur die Person am Zug kann aufdecken. Nach dem Beitritt klappt die Einladung ein und lässt sich wieder aufklappen.

Nur ein Sieg der Person, die die Tagesaufgabe gestartet hat, meldet Erfolg an die Reise und damit die Geschenk-LEDs. Ein Gast- oder Computersieg und ein Unentschieden lösen kein Geschenk aus. Eine frühere Geschenkmarkierung wird durch eine neue Runde nicht automatisch gelöscht; das entspricht dem bestehenden Lichtverhalten. Für einen sichtbaren Neustart das Licht vorher auf Aus stellen.

Nach Niederlage oder Unentschieden kann die einladende Person eine neue Netzwerkpartie im selben Raum starten. Der Gast wartet darauf. Im Computermodus kann jederzeit neu begonnen werden. **Runde verlassen / Modus wählen** beendet die gemeinsame Partie für beide. Ein Bot übernimmt nicht ungefragt einen abwesenden Menschen.

## Grenzen bei Verbindungsabbrüchen

- Nach fehlenden Rückmeldungen wird die Partie pausiert; Erkennung innerhalb etwa vier Sekunden, zusätzlich lokale Anfragezeitgrenzen.
- Kurze Unterbrechungen werden automatisch mit denselben Teilnehmer- und Zugkennungen wiederholt. Ein vollständiger aktueller Spielstand ersetzt veraltete Ansichten.
- Die einladende Seite führt die Spielregeln aus. Sie muss geöffnet bleiben; ein Betriebssystem darf ihre JavaScript-Ausführung nicht dauerhaft aussetzen. Beide Seiten möglichst im Vordergrund lassen.
- Nach mehr als 90 Sekunden ohne Rückmeldung der einladenden Seite läuft der Raum ab. Ein Neustart des Servers beendet ebenfalls alle Räume.
- Vollständiges Neuladen oder Verlassen ist kein Wiederverbinden: Teilnehmerkennungen und Spielzustand sind nur im Arbeitsspeicher. Danach neu einladen. Keine dauerhafte Fortschrittsspeicherung.
- Ein drittes Gerät wird abgelehnt. Raumcodes sind Einladungen in einem privaten LAN, keine öffentliche Konten-/Wettbewerbsplattform.

## Architekturentscheidung

Die Spiellogik bleibt JavaScript im Browser der einladenden Person. Das zweite Gerät sendet Aktionen und erhält eine öffentliche Ansicht. Der Server vermittelt diese Nachrichten, kennt aber weder das verdeckte Kartendeck noch Memory-Regeln. Die spätere Firmware muss deshalb keine Memory- oder Bot-Regeln in C++ nachbauen.

Für diese abwechselnden Züge verwenden wir **serielles HTTP-Polling im Abstand von 400 ms nach erfolgreicher Antwort**, bei Verbindungsfehlern 1200 ms. Aktionen stoßen eine frühere Abfrage an. Das nutzt den bereits geplanten HTTP-Stack und benötigt keine neue Bibliothek. WebSockets bleiben eine mögliche spätere Transportalternative für schnellere Spiele; sie sind hier noch nicht implementiert. Kein Bluetooth und kein Cloudserver erforderlich.

| Modul                                       | Verantwortung                                                                                                                  |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `web/games/memory/vendor/memory.js`         | Unveränderter übernommener Karten-/Paar-Kern                                                                                   |
| `web/games/memory/memory-duel.js`           | Synchroner Duellzustand: Zugrecht, Punkte, Rundennummer, Version, Gewinner; verdeckte Werte aus öffentlicher Ansicht entfernen |
| `web/games/memory/memory-bot.js`            | Aus beobachteten Karten lernen und erlaubten Zug wählen                                                                        |
| `web/games/memory/duel-controller.js`       | Bedenkzeit, Paaranzeige, Botzüge, Pause und Abbruch; kein DOM oder HTTP                                                        |
| `web/games/memory/memory-session.js`        | Lokalen Gegner oder Raumverbindung mit dem Duell verbinden; laufende Moduswechsel absichern                                    |
| `web/games/memory/memory-view.js`           | Karten, Punktestand, Eingaben und Zug-/Ergebnisanzeige                                                                         |
| `web/games/memory/advent-adapter.js`        | Seitenelemente verbinden, Einladung und Moduswahl, Gewinn an den bestehenden Spiel-Host melden                                 |
| `web/src/features/games/room-connection.js` | Spielunabhängige Abfragen, Wiederholung, Bestätigung und Verbindungsstatus                                                     |
| `web/src/services/room-client.js`           | HTTP-Zugriff und Antwortprüfung                                                                                                |
| `simulator/application/room-service.mjs`    | Raum, zwei Teilnehmer, begrenzte öffentliche Ansicht, offene Aktion und Ablaufzeit                                             |
| `simulator/http/room-handler.mjs`           | Raum-Endpunkte; HTTP-Verarbeitung ohne Spielregeln                                                                             |

Der bisherige Einzelspieler-Lebenszyklus `memory-round.js` wurde durch die Duellsteuerung ersetzt, nicht als ungenutzte Parallelimplementierung behalten. Der gemeinsame Spiel-Host und die Lichtsteuerung bleiben unverändert. Weitere Spiele können den Raumtransport nutzen, benötigen aber weiterhin eigene Mehrspielerregeln und öffentliche Ansichten.

## Fairness und Konsistenz

Der Bot erhält nur die öffentliche Kartenansicht und erinnert sich mit 70-prozentiger Wahrscheinlichkeit pro Beobachtung an ein Motiv. Kennt er ein passendes Paar, nutzt er es; ansonsten entdeckt er bevorzugt unbekannte Karten. Das ist eine bewusst fehlbare Heuristik, kein lernender KI-Dienst. Die Schwierigkeitswahl ist noch keine UI-Einstellung.

Die Autorität prüft Person am Zug, Rundennummer und Spielstandversion. Wiederholte/verspätete Aktionen verändern keinen neueren Spielstand. Eine Paarprüfung läuft erst, wenn beide Karten aufgedeckt sind. Bei Netzwerkspielen bleiben sie sichtbar, bis das zweite Gerät die Ansicht bestätigt hat; anschließend mindestens 1,1 Sekunden Betrachtungszeit. Auch das abschließende Ergebnis wird dem Gast vor der Lichtmeldung bestätigt.

Der Server liefert keine Teilnehmer-Tokens oder Host-Session-ID an den Gast. Verdeckte Motive werden als `null` übertragen. Das schützt vor versehentlicher Offenlegung, ist aber kein manipulationssicheres Wettbewerbsmodell: Die einladende Browserseite besitzt weiterhin das Kartendeck und die Gewinnbefugnis.

## Prüfungen und offene Arbeit

- Automatisch: bestehende Originaltests, Duellregeln, falscher Zug, alte Version/Runde, Punkte, Sieger/Verlierer/Unentschieden, Botwissen, Neustart, Abbruch, Moduswechsel während ausstehender Einladung.
- Raum-/HTTP-Tests: zwei Clients bis zum vollständigen Ergebnis und Geschenk, abgelehnter dritter Teilnehmer, wiederholte Aktionen, verlorene Antwort, Pause/Wiederverbindung, Ablauf, Größenlimits und fremde Herkunft.
- Browser: komplette Netzwerkpartie auf zwei getrennten Seiten (6:0 für den Gastgeber) sowie Computerduell bis zur Geschenkbestätigung gespielt; Karte auf beiden Seiten verglichen; Link und manuelle Codeeingabe, Tastatur, Verlassen und kompakte Ansicht geprüft.
- Die Browserseiten liefen auf demselben Rechner. Das ersetzt keinen Test mit zwei echten Handys, WLAN-Schwankungen oder dem ESP. Automatische Tests simulieren Unterbrechungen; ein echter WLAN-Ausfall wurde nicht erzeugt.
- [ ] Eigene Bilder/Motive ergänzen (ausdrücklich später).
- [ ] Zwölf Paare samt Layout und Tests freigeben; derzeit weiterhin 4/6/8, Standard 6.
- [ ] Zwei tatsächliche Handys testen, insbesondere Hintergrund/Displaysperre.
- [ ] Raum-Endpunkte auf ESP implementieren und gleichzeitig mit LED-Ausgabe testen.

Details zum Nachrichtenvertrag: [Raum-API](room-api.md).
