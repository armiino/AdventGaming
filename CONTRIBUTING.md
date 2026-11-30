# Am Projekt weiterarbeiten

## Einstieg

1. README lesen, Node 22 verwenden, `npm ci --ignore-scripts` ausführen.
2. [Architektur](docs/software/architecture.md) und [aktuellen Status](docs/software/status.md) lesen.
3. `npm run dev` starten und Tag 1 (2048) und Tag 2 (Memory) ausprobieren; erst danach den betroffenen Bereich ändern.
4. Kleine, thematisch zusammenhängende Commits erstellen. Keine neuen Spiele oder Designänderungen mit einem Infrastrukturumbau vermischen.

## Codekonventionen

- Eigener Code: kleine ES-Module, englische Bezeichner, verständliche deutsche UI-Texte und Dokumentation.
- An Modulgrenzen Typen aus `web/src/contracts/types.d.ts` über JSDoc verwenden. `npm run typecheck` prüft eigenen Browsercode, Konfiguration und alle Simulatormodule einschließlich HTTP strikt. Buildwerkzeuge und Tests werden durch Verhaltensprüfungen abgedeckt; fremder Spielcode ist bewusst nicht Teil der Typprüfung.
- Server: HTTP-Verarbeitung nach `simulator/http/`, Anwendungsregeln nach `simulator/application/`. Services erhalten Konfiguration/Abhängigkeiten als Argumente und verwenden fachliche Fehlercodes statt HTTP-Statuscodes.
- Eine Datei hat einen klaren Zweck. Keine spielabhängigen `if`-Ketten in `app.js`, kein direkter `fetch` aus einem Spiel, keine fest eingebauten Tageskoordinaten in der Steuerlogik.
- DOM nur in Ansichten; HTTP nur in den Controller-/Raum-Clients. Gemeinsam verwendete Regeln in `domain/` oder `contracts/`, nicht zwischen Ansichten hin- und herimportieren.
- Texte mit `textContent` einsetzen. Fremdspiele vor Aufnahme prüfen; ein gleicher Ursprung ist keine Sicherheitsisolation.
- Keine vorsorglichen Frameworks, Klassenhierarchien oder generischen Plugin-Systeme. Zuerst den konkreten Anwendungsfall lösen.
- Fehler sichtbar melden; asynchrone Runden gegen veraltete Antworten absichern. Keine stillen Erfolgsmeldungen bei fehlender Controllerbestätigung.
- Upstream-Spielcode minimal ändern. Herkunft, Revision, Lizenz und jede Abweichung in `THIRD_PARTY.md` pflegen. Keine Lizenztexte entfernen.

## Vor dem Commit

```sh
npm run format
npm run check
git diff --check
```

Bei UI-Änderungen zusätzlich Desktop und schmale Handyansicht, Tastaturbedienung, Start/Abbruch und Lichtsteuerung prüfen. Echte Touch- und Hardwaretests nur als bestanden markieren, wenn sie tatsächlich durchgeführt wurden.

README bei geänderten Startbefehlen oder Ordnern aktualisieren; Architektur bei geänderten Zuständigkeiten; API-Dokument bei Vertragsänderungen; Status bei abgeschlossenen oder neu offenen Arbeitsschritten. Bei neuer Hardwareversion nicht stillschweigend den bestehenden Verdrahtungsplan ändern.

## Abhängigkeiten und Geheimnisse

`package-lock.json` mitführen und in CI `npm ci` verwenden. Updates bewusst durchführen und danach prüfen; keine automatischen Major-Upgrades. Keine WLAN-Zugangsdaten, API-Schlüssel, privaten Fotos oder echten persönlichen Geschichten versehentlich veröffentlichen. `.env*` und `firmware/include/secrets.h` sind ignoriert. Persönliche Inhalte erst hinzufügen, wenn die Sichtbarkeit des Repositorys dazu passt.

Die CI führt dieselbe Prüfung wie lokal aus und hat nur Leserechte. Ein grüner CI-Lauf bestätigt keine elektrische Sicherheit und keinen tatsächlichen ESP-Flashvorgang.
