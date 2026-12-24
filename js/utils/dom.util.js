/**
 * Shared DOM sanitization helpers used by public and admin pages.
 */
function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttrUrl(url, allowBlob = false) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (/^(javascript|vbscript|data):/i.test(raw)) return '';
  if (/^blob:/i.test(raw) && !allowBlob) return '';
  return escapeHtml(raw);
}
