/** Fail with a useful message when the HTML and its view drift apart.
 * @template {HTMLElement} T
 * @param {string} id @param {{new(): T}} type @returns {T} */
export function element(id, type) {
  const node = document.getElementById(id);
  if (!(node instanceof type))
    throw new Error(`Element #${id} fehlt oder hat den falschen Typ.`);
  return node;
}
