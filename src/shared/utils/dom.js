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

export function openModal(el, { lockScroll = false } = {}) {
  if (!el) return;
  el.classList.remove('hidden');
  el.classList.add('flex');
  if (lockScroll && typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden';
  }
}

export function closeModal(el, { unlockScroll = false } = {}) {
  if (!el) return;
  el.classList.add('hidden');
  el.classList.remove('flex');
  if (unlockScroll && typeof document !== 'undefined') {
    document.body.style.overflow = '';
    document.body.classList.remove('overflow-hidden');
  }
}

export function setInputValue(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value;
}

export function getTrimmedValue(id, fallback = '') {
  const raw = document.getElementById(id)?.value;
  return typeof raw === 'string' ? raw.trim() : fallback;
}

export function parseIntInput(id, fallback = 10) {
  const parsed = parseInt(document.getElementById(id)?.value ?? '', 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export function triggerBlobDownload(content, mimeType, filename) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
