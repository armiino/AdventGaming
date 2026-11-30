# Karte, Geschichten und LED-Zuordnung ändern

## Geschichten und Tagesziele

`web/content/stations.js` enthält genau 24 Stationen. `day` ist ihre feste Identität, unabhängig von Position oder Titel. `title`, `story` und `goal` sind sichtbare Texte. `game: null` lässt eine Station sichtbar, aber nicht spielbar. `options` werden an das ausgewählte Spiel übergeben.

Die persönlichen Stationen stehen im Array `configuredStations`. Dort einen Tag bearbeiten oder ein neues Tagesobjekt ergänzen; der Export füllt die übrigen Tage automatisch mit Platzhaltern. Pro Tag nur ein Objekt anlegen. Memory nutzt aktuell `options: { pairs: 6, theme: 'emoji' }`: möglich sind 4/6/8 Paare sowie `emoji`/`numbers`; den Zieltext passend ändern. Keine HTML-Fragmente in Texte einsetzen; die Darstellung verwendet `textContent`. Fotos und zusätzliche Geschichtenformate sind nächste Designarbeit, noch keine implementierten Inhaltsfelder.

## Andere Landkarte

`web/content/map.js` liefert `width`, `height` und für jeden Tag genau einen Punkt `{ day, x, y }`. Koordinaten sind innerhalb dieses frei gewählten Zeichenraums, keine festen Bildschirmpixel. Die Ansicht rechnet auf die Bildschirmbreite um. Die Reihenfolge der Punkte im Array ist unabhängig von der Tageszuordnung; die Weglinie folgt der Stationsreihenfolge.

- Nur den Weg umlegen: Punkte in `map.js` verändern.
- Farben, Avatarform oder Hintergrund verändern: `web/app.css` und die Kartenstruktur in `web/index.html`.
- Einen ganz anderen Kartenrenderer einsetzen: `web/src/features/journey/map-view.js` ersetzen, seinen kleinen Vertrag erhalten: Er empfängt Stationen, Layout und `onSelect(day)`; er liefert `select(day)` zurück. Andere Module bleiben unverändert.

Genau 24 eindeutige Tagespunkte müssen innerhalb des Zeichenraums liegen. Der Konfigurationstest und der Export prüfen das. Ausreichende Abstände für berührbare Buttons sowie die schöne Darstellung sind zusätzlich im Browser zu prüfen; das garantiert kein Koordinatentest.

## LEDs am Baum zuordnen

`web/content/hardware.js` ist die einzige gepflegte Zuordnung. Aktuell 50 Pixel, pro Geschenk zwei: Tag 1 → `[0, 1]`, Tag 24 → `[46, 47]`; `[48, 49]` bleiben für Umgebungslicht. Das ist vorläufig und nach Montage an den tatsächlichen Säckchen zu prüfen.

Die Konfiguration verlangt eindeutige gültige Pixelindizes für alle 24 Tage. Mehrere Pixel je Geschenk sind möglich. Eine Bildschirmanzeige zählt für Menschen ab 1, die Konfigurationsdatei technisch ab 0. Nach Änderungen `npm run check`; `dist/controller-config.json` wird passend erzeugt. Später müssen Webexport und Controllerkonfiguration zusammen auf den ESP geladen werden.

Geschichten, Tagespositionen und LED-Zuordnung haben getrennte Dateien. Eine Änderung der Karte kann dadurch keine elektrische Zuordnung verschieben.

Memory ist jetzt ein Duell: `goal` sollte den Sieg beschreiben. Die Optionen betreffen weiterhin nur Paarzahl und Motivsatz. Eigene Fotos und zwölf Paare sind offene Aufgaben; Netzwerk- und Botregeln sind davon getrennt. [Memory-Modi](multiplayer.md).
