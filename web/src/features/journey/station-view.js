import { element } from '../../ui/dom.js';
export function createStationView() {
  const input = element('day', HTMLInputElement);
  const play = element('play', HTMLButtonElement);
  let available = false;
  let busy = false;
  const updatePlay = () => {
    play.disabled = busy || !available;
  };
  return {
    /** @param {import('../../contracts/types.js').Station} station
     * @param {import('../../contracts/types.js').GameDefinition|undefined} game */
    render(station, game) {
      input.value = String(station.day);
      element('station-number', HTMLParagraphElement).textContent =
        `ETAPPE ${String(station.day).padStart(2, '0')}`;
      element('station-title', HTMLHeadingElement).textContent = station.title;
      element('story', HTMLParagraphElement).textContent = station.story;
      element('goal', HTMLParagraphElement).textContent = game
        ? `${game.title} · ${station.goal}`
        : station.goal;
      element('station-status', HTMLParagraphElement).textContent =
        game?.instructions ?? 'Diese Station ist noch nicht spielbar.';
      available = !!game;
      updatePlay();
    },
    /** @param {boolean} value */
    setBusy(value) {
      busy = value;
      updatePlay();
    },
  };
}
