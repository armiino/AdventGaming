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
