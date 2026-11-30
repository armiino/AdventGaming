import { element } from '../../ui/dom.js';
/** @param {import('../../contracts/types.js').Station[]} stations
 * @param {import('../../contracts/types.js').MapLayout} layout
 * @param {(day:number)=>void} onSelect */
export function createMapView(stations, layout, onSelect) {
  const map = element('map', HTMLDivElement);
  const avatar = element('avatar', HTMLDivElement);
  const svg = map.querySelector('svg');
  const trail = map.querySelector('#trail');
  if (!svg || !trail) throw new Error('Die Kartengrafik fehlt.');
  svg.setAttribute('viewBox', `0 0 ${layout.width} ${layout.height}`);
  const points = new Map(layout.points.map((point) => [point.day, point]));
  const ordered = stations.map((station) => points.get(station.day));
  trail.setAttribute(
    'd',
    ordered
      .map((point, index) => `${index ? 'L' : 'M'} ${point?.x} ${point?.y}`)
      .join(' '),
  );
  const buttons = new Map();
  for (const station of stations) {
    const point = points.get(station.day);
    if (!point) throw new Error(`Kartenpunkt für Tag ${station.day} fehlt.`);
    const button = document.createElement('button');
    button.className = `node${station.game ? ' available' : ''}`;
    button.style.left = `${(point.x / layout.width) * 100}%`;
    button.style.top = `${(point.y / layout.height) * 100}%`;
    button.textContent = String(station.day);
    button.setAttribute(
      'aria-label',
      `Tag ${station.day}${station.game ? ', spielbar' : ', in Planung'}`,
    );
    button.addEventListener('click', () => onSelect(station.day));
    map.append(button);
    buttons.set(station.day, button);
  }
  return {
    /** @param {number} day */
    select(day) {
      const point = points.get(day);
      if (!point) return;
      for (const [number, button] of buttons)
        button.setAttribute('aria-pressed', String(number === day));
      avatar.style.left = `${(point.x / layout.width) * 100}%`;
      avatar.style.top = `${(point.y / layout.height) * 100}%`;
    },
  };
}
