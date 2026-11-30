# Hardwareplanung

Der [Elektronikbauplan](elektronik-bauplan.md) wurde bei der Repositorymigration am 30.11.2026 **inhaltlich unverändert** aus der bisherigen Planung übernommen. Er enthält Materialliste, Klemmenbelegung, Verdrahtung und schrittweise Inbetriebnahme. Seine ursprünglichen Abhakfelder sind weiterhin offen; eine übernommene Planung ist kein Nachweis über geliefertes oder geprüftes Material.

## Bezug zur Software

- Geplantes Board: ESP32-S3 N16R8, WLAN, 16 MB Flash und 8 MB PSRAM.
- Kette: 50 einzeln adressierbare WS2811-RGB-Pixel, 5 V.
- Geplanter Datenpin: GPIO4 über Adafruit Pixel Shifter 6066 und Datenwiderstand.
- Netzteil: MeanWell 5 V / 4 A; LEDs werden separat versorgt, nicht durch das ESP-Board.
- Die Softwarezuordnung in `web/content/hardware.js` ist vorläufig; die reale Reihenfolge am Baum muss geprüft werden.

## Vor echtem Betrieb weiterhin offen

- [ ] Gelieferte Boardvariante und Schraubadapter mechanisch und elektrisch abgleichen.
- [ ] Ketteneingang, Polarität und Farbreihenfolge prüfen.
- [ ] Klemmen, Leiter, Sicherung und Kondensator nach dem Bauplan prüfen und zugentlastet befestigen.
- [ ] Elektronik in der vorgesehenen Box fest montieren; keine lose liegenden blanken Kontakte.
- [ ] Firmware separat bauen und auf dem gelieferten Board prüfen.
- [ ] LED-Leistungsbegrenzung unabhängig von Browserwerten umsetzen und unter Last prüfen.
- [ ] Abhakliste des Bauplans abarbeiten und Ergebnis hier dokumentieren.

Die Repositoryarbeit ändert weder die Verdrahtung noch bestätigt sie die elektrische Betriebssicherheit. Firmware- und Leistungsgrenzen gehören in die kommende Hardwareinbetriebnahme, nicht nur in den Helligkeitsregler der Webseite.
