import { element } from '../../ui/dom.js';
import { errorMessage } from '../../contracts/errors.js';
/** @param {import('../../contracts/types.js').Controller} controller @param {(message:string)=>void} notice */
export function createLightFeature(controller, notice) {
  const color = element('color', HTMLInputElement);
  const brightness = element('brightness', HTMLInputElement);
  const output = element('brightness-value', HTMLOutputElement);
  const container = element('pixels', HTMLDivElement);
  const buttons = [...document.querySelectorAll('button[data-mode]')].filter(
    (button) => button instanceof HTMLButtonElement,
  );
  /** @type {import('../../contracts/types.js').LightMode} */
  let mode = 'off';
  /** @param {boolean} value */
  const disable = (value) => {
    color.disabled = value;
    brightness.disabled = value;
    buttons.forEach((button) => {
      button.disabled = value;
    });
  };
  /** @param {import('../../contracts/types.js').LightState} state */
  function render(state) {
    mode = state.mode;
    color.value = state.color;
    brightness.value = String(state.brightness);
    output.textContent = `${state.brightness} %`;
    if (container.children.length !== state.pixelCount) {
      container.replaceChildren(
        ...Array.from({ length: state.pixelCount }, (_, index) => {
          const pixel = document.createElement('span');
          pixel.className = 'pixel';
          pixel.title = `LED ${index + 1}`;
          return pixel;
        }),
      );
    }
    buttons.forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode)),
    );
    [...container.children].forEach((node, index) => {
      if (!(node instanceof HTMLElement)) return;
      const gift = state.giftPixels.includes(index);
      node.style.background = gift
        ? '#f9d57e'
        : mode === 'white'
          ? '#fff3d5'
          : mode === 'color'
            ? state.color
            : mode === 'rainbow'
              ? `hsl(${(index * 360) / state.pixelCount} 80% 65%)`
              : '#273739';
      node.style.opacity = gift
        ? '1'
        : mode === 'off'
          ? '1'
          : String(state.brightness / 100);
      node.classList.toggle('gift', gift);
    });
    element('light-status', HTMLParagraphElement).textContent = state.giftDay
      ? `Geschenk ${state.giftDay} gefunden · LEDs ${state.giftPixels.map((pixel) => pixel + 1).join(' und ')} hervorgehoben (vorläufige Zuordnung).`
      : `${state.pixelCount} LEDs${state.simulated ? ' simuliert' : ''} · Noch kein Geschenk hervorgehoben.`;
    element('connection', HTMLSpanElement).textContent = state.simulated
      ? 'ESP simuliert'
      : 'ESP verbunden';
    element('environment', HTMLSpanElement).textContent = state.simulated
      ? 'Vorschau · ohne ESP'
      : 'Dein Adventsbaum';
  }
  disable(true);
  let queue = controller
    .state()
    .then(render)
    .catch((error) => {
      element('connection', HTMLSpanElement).textContent = 'Keine Verbindung';
      element('environment', HTMLSpanElement).textContent =
        'Controller nicht erreichbar';
      notice(errorMessage(error));
    })
    .finally(() => disable(false));
  /** @param {import('../../contracts/types.js').LightMode} nextMode */
  function send(nextMode) {
    const settings = {
      mode: nextMode,
      color: color.value,
      brightness: Number(brightness.value),
    };
    queue = queue
      .then(() => controller.lights(settings))
      .then((state) => {
        render(state);
        notice('');
      })
      .catch((error) => notice(errorMessage(error)));
  }
  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      const nextMode = button.dataset.mode;
      if (
        nextMode === 'off' ||
        nextMode === 'white' ||
        nextMode === 'color' ||
        nextMode === 'rainbow'
      )
        send(nextMode);
    }),
  );
  color.addEventListener('change', () => send('color'));
  brightness.addEventListener('input', () => {
    output.textContent = `${brightness.value} %`;
  });
  brightness.addEventListener('change', () => send(mode));
  return { render, settled: () => queue };
}
