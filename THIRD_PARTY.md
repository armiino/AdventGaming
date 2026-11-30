# Übernommene Quellen

## 2048

- Original: https://github.com/gabrielecirulli/2048
- Autor: Gabriele Cirulli und Mitwirkende
- Übernommener Commit: `478b6ec346e3787f589e4af751378d06ded4cbbc`
- Abruf: 29.11.2026
- Lizenz: MIT; vollständige Datei in `web/games/2048/LICENSE.txt`.
- Versionsgebundener Vergleich: https://github.com/gabrielecirulli/2048/tree/478b6ec346e3787f589e4af751378d06ded4cbbc

Unverändert übernommen: Spielfeld-, Kachel- und Eingabelogik sowie benötigte Polyfills und die vorhandene Speicherklasse. Die originale Startdatei wird durch unseren Adapter ersetzt.

Änderungen:

1. `js/game_manager.js`: Gewinnschwelle liest optional `window.ADVENT_TARGET`; ohne diese Variable bleibt sie 2048.
2. `js/html_actuator.js`: Gewinn-/Verlusttexte auf Deutsch.
3. `style/main.css`: Import der zusätzlichen Schriftdateien entfernt; Systemschrift über eigenes CSS.
4. `index.html`: deutsche Texte, responsive Meta-Angabe, lokale eigene Darstellung, Lizenzhinweis, alternative Richtungstasten, Adapter statt Original-Startdatei.
5. Neu: `advent-adapter.js` meldet den Sieg genau einmal an die Elternseite, startet das Spiel und deaktiviert dauerhafte Speicherung durch Nutzung des bereits vorhandenen RAM-Speichers.
6. Neu: `advent.css` enthält Darstellungsanpassungen. Keine externen Bilder, Fonts oder Sounds übernommen.

Die SPIELLOGIK ist überwiegend Originalcode. Die Nutzung der vorhandenen Touch-Events wird noch auf dem tatsächlichen Zielhandy geprüft. Das Projekt ist kein offizielles Angebot des Originalautors.

Für jedes weitere Spiel vor Einbau dieselben Angaben erfassen. Eine pauschale Open-Source-Angabe im Blog genügt nicht für die Rechte an enthaltenen Bildern und Sounds.

## Memory

- Original: https://github.com/sen-ltd/memory-game
- Autor und Copyright: 2026 SEN LLC (SEN 合同会社)
- Übernommener Commit: `7be6a32f0913c5325208e33fb059b4061fb03704`
- Abruf und Prüfung: 30.11.2026
- Lizenz: MIT; vollständige Originaldatei in `web/games/memory/LICENSE.txt`.
- Versionsgebundener Vergleich: https://github.com/sen-ltd/memory-game/tree/7be6a32f0913c5325208e33fb059b4061fb03704

Unverändert übernommen: `src/memory.js` als `web/games/memory/vendor/memory.js` (Spiellogik, 183 Zeilen). SHA-256: `11895d380f36b1870d562965041c3d4a394248a8e1fc29128ace79446ff37a21`.

Die 38 Originaltests aus `tests/memory.test.js` liegen in `tests/memory-upstream.test.mjs`; ausschließlich der Importpfad wurde angepasst. Originalkern, Tests und Lizenz bleiben von unserer Formatierung ausgenommen.

Eigene Ergänzungen: Typdeklaration `vendor/memory.d.ts`, deutsche Oberfläche (`index.html`, `memory.css`, `memory-view.js`), Duellregeln (`memory-duel.js`), Computergegner (`memory-bot.js`), Lebenszyklus und verzögerte Paarprüfung (`duel-controller.js`), Zusammensetzung mit der Raumverbindung (`memory-session.js`), Optionsprüfung und einmalige Gewinnmeldung (`integration.js`) sowie deren Zusammensetzung (`advent-adapter.js`). Die Originaloberfläche, Speicherung und Übersetzungsdateien wurden nicht übernommen. Es wurden keine Bilder, Fonts oder Sounds kopiert; die Kartensymbole sind System-Emojis oder Zahlen.

Wir verwenden den vorhandenen Spielkern mit einer eigenen Oberfläche, nicht das unveränderte Gesamtspiel. Auswahl, Befunde und Prüfungen: [Memory-Codeprüfung](docs/software/memory-review.md).
