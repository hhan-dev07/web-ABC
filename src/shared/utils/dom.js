// Sources: docs/architecture/shared-core.md#4-srcsharedutils-hàm-thuần-dùng-chung; docs/03_DESIGN.md#DEC-004
const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
};

/**
 * Escape text content before inserting into HTML templates.
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

/**
 * Escape a value for safe interpolation inside quoted HTML attributes.
 */
export function escapeAttr(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch])
    .replace(/`/g, '&#96;');
}

export function openModal(el) {
  if (!el) return;
  el.classList.remove('hidden');
  el.classList.add('flex');
}

export function closeModal(el) {
  if (!el) return;
  el.classList.add('hidden');
  el.classList.remove('flex');
}

/**
 * Register a global Escape listener that runs active modal close handlers.
 * `getCloseHandlers` should return an array of functions to invoke on Escape.
 * Returns an unsubscribe callback.
 */
export function bindEscapeToClose(getCloseHandlers) {
  if (typeof document === 'undefined' || typeof getCloseHandlers !== 'function') {
    return () => {};
  }

  const onKeyDown = (event) => {
    if (event.key !== 'Escape') return;
    const handlers = getCloseHandlers() || [];
    for (const handler of handlers) {
      if (typeof handler === 'function') handler();
    }
  };

  document.addEventListener('keydown', onKeyDown);
  return () => document.removeEventListener('keydown', onKeyDown);
}
