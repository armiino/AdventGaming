# Raum-API · Ergänzung zur Controller-API Version 1

Die Endpunkte ergänzen die bestehende [Controller-API](controller-api.md). Sie vermitteln Spielnachrichten und verändern selbst keine LEDs. Alle Aufrufe sind POST mit JSON unter demselben Ursprung. Maximal 16 KiB je Anfrage; öffentliche Ansicht höchstens 10.000 JavaScript-Zeichen, Aktionsinhalt höchstens 512. Der tatsächliche ESP-Pufferbedarf ist beim Firmwareport in Bytes festzulegen und zu messen.

Ein Client erzeugt pro Seitenlebensdauer ein zufälliges Token mit 16 Bytes (`crypto.getRandomValues`, 32 Hexzeichen). Das Token steht nur im Anfragekörper, niemals in der Einladung. Ein Raumcode besteht aus acht Hexzeichen und berechtigt genau einen zweiten Teilnehmer zum Beitritt.

| Endpunkt            | Körper zusätzlich zu `token`                        | Verhalten                                                                                                                   |
| ------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `/api/rooms/create` | `session`, `game`                                   | Aktuelle Controller-Runde prüfen, Raum anlegen. Gleiche Session und gleiches Token liefern denselben Raum bei Wiederholung. |
| `/api/rooms/join`   | `room`                                              | Gast reservieren; gleiches Token darf wiederholen, anderes drittes Token wird abgelehnt. Startet keine Controller-Runde.    |
| `/api/rooms/sync`   | `room`, `seenRevision`, optional Rollenfelder unten | Anwesenheit aktualisieren und Raumansicht zurückgeben.                                                                      |
| `/api/rooms/leave`  | `room`                                              | Beide berechtigten Teilnehmer dürfen den Raum schließen; Antwort `{ "closed": true }`.                                      |

Nur die einladende Rolle sendet `publish: { revision, snapshot }` und `ack` (zuletzt bearbeitete Aktions-ID). Nur der Gast sendet `action: { id, payload }`. Aktions-IDs beginnen bei 1 und steigen lückenlos. Es darf höchstens eine noch nicht bestätigte Gastaktion offen sein. Wiederholte Aktions-IDs werden nicht erneut eingereiht. Veraltete Publikationen ersetzen keine neuere Ansicht.

## Raumansicht

```json
{
  "room": "ABCDEF12",
  "role": 1,
  "ready": true,
  "joined": true,
  "revision": 3,
  "snapshot": {},
  "action": null,
  "receivedAction": 1,
  "processedAction": 1,
  "guestSeen": 3
}
```

`role` ist 0 für die einladende Person und 1 für den Gast. `revision` beginnt bei -1, `snapshot` zunächst bei `null`. `action` ist nur in Antworten an Rolle 0 sichtbar. `receivedAction` bestätigt Eingang, `processedAction` die Bearbeitung durch die Spielautorität; beides ist keine Behauptung, dass ein fachlich ungültiger Zug ausgeführt wurde. `guestSeen` bestätigt die zuletzt dargestellte öffentliche Revision. Beide Teilnehmer gelten nach weniger als vier Sekunden ohne Rückmeldung als anwesend.

Die Raumverwaltung behandelt `snapshot` und `payload` als begrenzte JSON-Objekte. Das Spiel validiert deren fachliche Struktur selbst. Für Memory ist die Aktion `{ cardId, revision, round }`. Die öffentliche Ansicht enthält Karten mit `value: null` bei verdeckten Motiven, Punktestand, Zugrecht, Phase, Rundennummer und Gewinner. Typen und Prüfungen: `rooms.d.ts`, `room-validation.js`, `duel-types.d.ts`, `isDuelView`.

Die Host-Seite verarbeitet eine Gastaktion höchstens einmal und bestätigt auch abgewiesene veraltete Züge. Der Gast hält Eingaben bis zu deren Bearbeitungsbestätigung gesperrt. Nach einer verlorenen Antwort wird dieselbe Aktion wiederholt, keine neue ID erzeugt. Abfragen laufen seriell; Antworten einer bereits geschlossenen Verbindung werden ignoriert.

## Lebensdauer und Fehler

Räume sind flüchtig. Mehr als 90 Sekunden ohne Host-Rückmeldung, eine beendete/ersetzte Controller-Session oder explizites Verlassen machen sie ungültig. Die Bereinigung erfolgt bei Raum-Anfragen. Höchstens vier Räume sind im Service erlaubt; der aktuelle Controller besitzt ohnehin nur eine aktive Tagesaufgabe.

Fehlerformat bleibt `{ "error": "Lesbare Meldung" }`: 400 ungültige Inhalte, 403 fremde Origin, 404 unbekannter Endpunkt, 405 falsche Methode, 409 fehlender/geschlossener/belegter Raum oder nicht erlaubte Rollenaktion, 413 Anfrage zu groß, 415 kein JSON. Der Browser beendet bei 400/403/409 den Verbindungsversuch und zeigt die Meldung. Netzwerkfehler und Serverfehler werden mit Abstand wiederholt.

WLAN-Transport erfolgt lokal über HTTP. Es gibt keine Konten, keine Ende-zu-Ende-Verschlüsselung durch diese API und keinen Schutz vor einem absichtlich manipulierenden Gastgeber. Nicht als öffentliche Internetplattform betreiben. Eine neue LED-Gewinnregel wurde nicht in diesen Service eingebaut: Die vorhandene geprüfte Frame-Meldung und der Controller übernehmen die Geschenkzuordnung.
