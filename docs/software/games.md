# Ein Spiel hinzufügen oder austauschen

Die Reise braucht keine 24 verschiedenen Frameworks. Sie braucht pro aufgenommenem Spiel eine lokal startbare HTML-Seite und eine zuverlässige Erfolgsmeldung. Plain JavaScript, Canvas und Phaser sind möglich; das Spiel bringt seine benötigte Laufzeit lokal mit. Phaser liefert die Engine, nicht automatisch 24 fertige Spiele.

## Aufnahme eines bestehenden Spiels

1. Originalrepository, genaue Revision, Lizenz und Rechte an Bildern/Audio prüfen. Mobile Bedienung und Abhängigkeiten ansehen. Hohe Sternzahlen allein belegen weder Sicherheit noch Eignung.
2. Benötigte Laufzeitdateien nach `web/games/<spiel-id>/` übernehmen. Kein fremdes `.git`, `node_modules`, Tracking, CDN oder Build-Werkzeug in den Webexport kopieren. Wenn ein Spiel gebaut werden muss, den reproduzierbaren Build und die übernommene Revision dokumentieren.
3. Lizenzdatei erhalten und `THIRD_PARTY.md` um Herkunft und Änderungen ergänzen. Einträge und Hilfe ergänzen:

   ```js
   // web/content/games.js
   memory: {
     title: 'Memory',
     entry: '/games/memory/index.html',
     instructions: 'Karten antippen und Paare finden',
   }
   ```

4. In `web/content/stations.js` einem Tag `game: 'memory'`, eine passende `goal`-Beschreibung und beispielsweise `options: { pairs: 6, theme: 'emoji' }` geben. Memory ist bereits auf Tag 2 eingebunden und dient als konkretes Beispiel.
5. Im Spiel einen kleinen Adapter ergänzen: Optionen lesen und auf erlaubte Werte begrenzen, neue Runde starten, dauerhafte Spielstandspeicherung bei Bedarf deaktivieren, beim echten Erfolg die Meldung senden. Beispiel:

   ```js
   const session = new URLSearchParams(location.search).get('session');
   let reported = false;
   function onActualGameWon() {
     if (!session || reported || parent === window) return;
     reported = true;
     parent.postMessage(
       { type: 'advent:win', version: 1, session, game: 'memory' },
       location.origin,
     );
   }
   ```

   `onActualGameWon` mit dem tatsächlichen Gewinnereignis des Originalspiels verbinden. Kein Erfolg allein durch Start oder Schließen. Die Reise übernimmt Übertragungswiederholungen, wenn der Controller nicht antwortet.

6. Test für den tatsächlichen Erfolg schreiben; den bestehenden [2048-Regressionstest](../../tests/legacy-game.test.mjs) als Muster verwenden. Start, Niederlage, Wiederholung und Abbruch prüfen. Anschließend `npm run check` und Handytest durchführen.

## Ein bestehendes Spiel ersetzen

Nur Registry und Stationszuordnung ändern und das neue Spiel samt Adapter ablegen. Weder Karte noch Lichtsteuerung benötigen Sonderfälle. Ein nicht genutzter Spielordner kann nach einer Referenzprüfung entfernt werden; bis dahin wird er weiterhin exportiert und zählt zum Speicherbudget.

## Grenzen pro Spiel

- Eintrittsdatei unter `/games/`, relative lokale Assets, alle Ressourcen ohne externes Netz erreichbar.
- Sinnvoller klarer Tagesgewinn; Endlosspiele brauchen eine definierte Zielbedingung.
- Kleine Dateigröße, Smartphone-Bedienung, keine versteckten Tastaturpflichten.
- Lizenz und Versionsbindung vor Aufnahme, Fremdspieländerungen dokumentieren.
- Beim Verlassen wird der iframe entfernt. Alle Spielzustände und Browser-Timer dieses Frames enden damit. Fortschritt wird nicht absichtlich gespeichert.

## Bereits enthalten

| Tag | Spiel  | Integration und Optionen                                                                                                                                                                         |
| --- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | 2048   | Bestehendes Spiel einschließlich angepasster Oberfläche, Ziel 128; Touch/Pfeiltasten/zusätzliche Richtungstasten. Der Adapter erlaubt bestimmte Zweierpotenz-Ziele.                              |
| 2   | Memory | Unveränderter vorhandener Spielkern mit eigener kleiner Oberfläche; sechs Paare, Duell gegen Computer oder zweite Person, kein Zeitlimit. Erlaubt sind 4/6/8 Paare und Motive `emoji`/`numbers`. |

Ein Zielwechsel muss zur Beschreibung und zu den erlaubten Adapteroptionen passen. Memory trennt Regeln, Rundenlebenszyklus, Ansicht und Gewinnmeldung; [Codeprüfung und Zuständigkeiten](memory-review.md). Die [Memory-Tests](../../tests/memory.test.mjs) sind ein weiteres Muster für Erfolg, Abbruch und verspätete Rückrufe. Beide Spiele verwenden denselben Host und dieselbe Controller-Schnittstelle ohne spielabhängige Sonderfälle.

## Mehrspielerfähigkeit

Memory ist das erste Spiel mit zwei Gegnerarten. Der Raumtransport ist gemeinsam nutzbar, die eigentlichen Duellregeln bleiben im Spiel. Eine einfache `postMessage`-Gewinnmeldung macht ein Einzelspiel noch nicht mehrspielerfähig. Details und Verantwortlichkeiten: [Memory und Raumtransport](multiplayer.md).
