import { stations } from '../content/stations.js';
import { games } from '../content/games.js';
import { mapLayout } from '../content/map.js';
import { hardware } from '../content/hardware.js';
import { suggestedDay, isAdventDay } from './domain/calendar.js';
import { validateConfiguration } from './domain/configuration.js';
import { createControllerClient } from './services/controller-client.js';
import { createMapView } from './features/journey/map-view.js';
import { createStationView } from './features/journey/station-view.js';
import { createLightFeature } from './features/lights/light-feature.js';
import { createGameHost } from './features/games/game-host.js';
import { element } from './ui/dom.js';
import { errorMessage } from './contracts/errors.js';

/** @param {string} message */
const notice = (message) => {
  element('notice', HTMLParagraphElement).textContent = message;
};
function startApplication() {
  validateConfiguration(stations, games, mapLayout, hardware);
  let selected = suggestedDay();
  let waitingForLights = false;
  const controller = createControllerClient();
  const stationView = createStationView();
  const lights = createLightFeature(controller, notice);
  const host = createGameHost(controller, games, {
    onLights: lights.render,
    onError: notice,
    onBusy: stationView.setBusy,
  });
  const map = createMapView(stations, mapLayout, select);
  /** @param {number} day */
  function select(day) {
    if (!isAdventDay(day)) {
      notice('Bitte einen Tag von 1 bis 24 eingeben.');
      return;
    }
    const station = stations.find((station) => station.day === day);
    if (!station) return;
    selected = day;
    stationView.render(station, station.game ? games[station.game] : undefined);
    map.select(day);
    notice('');
  }
  element('day', HTMLInputElement).addEventListener('change', (event) => {
    if (event.target instanceof HTMLInputElement)
      select(Number(event.target.value));
  });
  element('today', HTMLButtonElement).addEventListener('click', () =>
    select(suggestedDay()),
  );
  element('date-note', HTMLParagraphElement).textContent =
    new Date().getMonth() === 11
      ? 'Nach dem Datum dieses Geräts. Frühere Tage bleiben wählbar.'
      : 'Außerhalb Dezember starten wir bei Tag 1. Alle Tage sind manuell wählbar.';
  element('play', HTMLButtonElement).addEventListener('click', async () => {
    if (waitingForLights) return;
    const day = selected;
    waitingForLights = true;
    stationView.setBusy(true);
    try {
      await lights.settled();
      await host.start(day);
    } finally {
      waitingForLights = false;
      stationView.setBusy(false);
    }
  });
  select(selected);
}
try {
  startApplication();
} catch (error) {
  notice(errorMessage(error));
  element('play', HTMLButtonElement).disabled = true;
}
