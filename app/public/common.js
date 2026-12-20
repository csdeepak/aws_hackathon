// Small helpers shared by every page.
export async function api(path, options = {}) {
  let res;
  try {
    res = await fetch(path, options);
  } catch {
    throw new Error("Couldn't reach the Andaaz Se server. Is it running?");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.message || body.error || `Error ${res.status}`), { code: body.error, status: res.status });
  return body;
}

export const $ = (sel, root = document) => root.querySelector(sel);

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) node.append(c instanceof Node ? c : String(c));
  return node;
}

export const secs = (n) => `${Number(n).toFixed(2)} s`;

export function showError(container, err) {
  put(container, el('div', { class: 'error', role: 'alert' }, err.message || String(err)));
}

export const TYPE_LABEL = { ingredient: 'Ingredient', step: 'Step', term: 'Term', condition: 'Adjust', secret: "Dadi's secret" };
export const params = new URLSearchParams(location.search);

// Replaces a container's content. Accepts nested arrays and skips empty values (false, null, '').
export function put(container, ...children) {
  container.replaceChildren(...children.flat(Infinity).filter((c) => c != null && c !== false && c !== ''));
}
