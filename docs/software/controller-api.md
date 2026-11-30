# Controller-API · Version 1

Browser und Controller verwenden denselben Ursprung. Heute liefert Node sowohl `web/` als auch `/api/`; später soll das der ESP aus LittleFS übernehmen. Keine feste IP im Browsercode. `web/src/contracts/types.d.ts` beschreibt die Typen, `validation.js` prüft Antworten zur Laufzeit. [HTTP-Integrationstest](../../tests/http.test.mjs) verwendet den echten Browser-Client gegen den Simulator.

## Endpunkte

| Methode und Pfad        | Anfrage                                                     | Antwort                                   |
| ----------------------- | ----------------------------------------------------------- | ----------------------------------------- |
| GET `/api/state`        | keine                                                       | Lichtzustand                              |
| POST `/api/lights`      | `{ "mode": "color", "color": "#f5c96a", "brightness": 25 }` | Lichtzustand, Geschenkmarkierung gelöscht |
| POST `/api/game/start`  | `{ "day": 1 }`                                              | neue Runde; ersetzt eine vorherige Runde  |
| POST `/api/game/win`    | `{ "session": "<id>", "game": "2048" }`                     | Lichtzustand mit Geschenkmarkierung       |
| POST `/api/game/cancel` | `{ "session": "<id>" }`                                     | Lichtzustand; passende Runde beendet      |

POST erfordert `Content-Type: application/json`. Maximal 2048 Byte pro Anfrage. Eine vorhandene fremde Origin wird abgelehnt. Fehler sind `{ "error": "Lesbare Meldung" }` mit passendem Status: 400 ungültige Werte/JSON, 403 fremde Herkunft, 404 unbekannter Pfad, 405 Methode, 409 nicht spielbare Station oder veraltete Runde, 413 zu groß, 415 falscher Inhaltstyp.

### Lichtzustand

```json
{
  "apiVersion": 1,
  "simulated": true,
  "pixelCount": 50,
  "mode": "off",
  "color": "#f5c96a",
  "brightness": 25,
  "giftDay": null,
  "giftPixels": []
}
```

Modi: `off`, `white`, `color`, `rainbow`. Helligkeit ist eine ganze Zahl 0–100; Farbe sechsstelliger Hexwert. `giftPixels` sind nullbasierte Indizes. Ein Sieg an Tag 1 setzt vorläufig `giftDay: 1` und `giftPixels: [0, 1]`. Nach einem weiteren Sieg wird nur das zuletzt gewonnene Geschenk hervorgehoben. Die Simulation zeichnet die Markierung zur Erkennbarkeit separat hell; die Firmware muss **auch für diese Markierung** ihre globale Strom-/Helligkeitsgrenze erzwingen. Der Prozentwert ist keine physikalische Leistungszusage.

### Neue Runde

```json
{
  "id": "opaque-unique-session-id",
  "day": 1,
  "game": "2048",
  "options": { "target": 128 }
}
```

Optionen sind einfache Zeichenketten, Zahlen oder Wahrheitswerte, keine verschachtelten Objekte. `session` ist als Optionsname reserviert. Tag, Spiel und Optionen stammen aus der Controllerkonfiguration. Der Client darf im Gewinnaufruf **keine LED-Indizes wählen**. Wiederholter Gewinn derselben aktuellen Runde ist idempotent. Ein veraltetes Cancel darf keine neuere Runde beenden. Cancel löscht nicht eine bereits bestätigte Geschenkmarkierung.

Bei einem Übertragungsfehler kann unklar sein, ob der Controller den Sieg bereits erhalten hat: der Browser lässt denselben Gewinn erneut senden. Nach einem Controllerneustart sind alle Runden ungültig; dann neu starten. Ein abgebrochener Bildschirm kann bereits erfolgte Controlleraktionen nicht rückgängig machen.

## Spiel → Reise

Das eingebettete Spiel bekommt `session` und Tagesoptionen als URL-Parameter und sendet beim echten Erfolg:

```js
parent.postMessage(
  { type: 'advent:win', version: 1, session, game: '2048' },
  location.origin,
);
```

Die Reise prüft Ursprung, Framefenster, Typ, Version, Spiel-ID und Runden-ID, dann ruft sie `/api/game/win` auf. Ein Spiel ruft die Licht-/Gewinn-API nicht selbst auf. Memory nutzt für die Zweispieler-Verbindung einen getrennten Raum-Client. Der Host verhindert parallele Gewinnübertragungen und ignoriert verspätete UI-Ergebnisse geschlossener Runden.

## Grenzen

Ein privates lokales Projekt, keine öffentliche Mehrbenutzerplattform: keine Anmeldung und kein serverseitiger Beweis, dass wirklich gewonnen wurde. Memory gleicht seine Partie über die zusätzliche [Raum-API](room-api.md) zwischen zwei Geräten ab. Gäste starten dabei keine neue Controller-Runde. Ein unabhängiger zweiter Tagesstart ersetzt weiterhin die aktive Runde; bestehende Räume werden dann ungültig. Die allgemeine Lichtansicht wird weiterhin nur auf eigene Anfragen bzw. Neuladen aktualisiert.

iframes trennen Spiel-Layout und Lebensdauer, aber gleich-originige Spiele sind kein Sicherheits-Sandbox für beliebigen Fremdcode. Deshalb ausschließlich geprüfte, lokal gespeicherte Quellen verwenden. CSP beschränkt Skripte/Verbindungen auf den eigenen Ursprung. Keine Cloud-Anbindung und kein Internet-Portforwarding. [MDN: postMessage und Herkunftsprüfung](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage).

## Übergang zur Firmware

`npm run build` erzeugt `dist/controller-config.json` aus denselben Stations- und LED-Daten wie der Simulator. Die Firmware soll diese validierte Konfiguration laden; Browsercode bleibt gleich. Auf dem ESP `simulated: false` liefern, dieselben Fehler-/Rundenregeln implementieren und statische Dateitypen korrekt ausliefern. Der heutige API-Vertrag ist implementiert und getestet; seine Firmwareimplementierung steht noch aus.

Für den Zweispielermodus muss die Firmware zusätzlich den [Raumvertrag](room-api.md) implementieren. Eine reine Umsetzung der ursprünglichen Licht-/Spiel-Endpunkte reicht dafür nicht.
