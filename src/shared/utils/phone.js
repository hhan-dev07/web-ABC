// Sources: docs/architecture/shared-core.md#4-srcsharedutils-hàm-thuần-dùng-chung; docs/database/schema.md#3-bảng-leads
const VN_PHONE_REGEX = /^0[35789]\d{8}$/;

/**
 * Normalize and validate a Vietnamese mobile phone number.
 * Supports spaces/dots/dashes, `+84`, 11-digit `84`, and 9-digit `[35789]xxxxxxxx` (auto-prefixed with `0`).
 * Returns the normalized 10-digit string (e.g. `0901234567`) or `null` if invalid.
 */
export function normalizeVNPhone(rawPhone) {
  if (rawPhone === null || rawPhone === undefined) return null;
  let cleaned = String(rawPhone).trim().replace(/[\s.-]/g, '');

  if (cleaned.startsWith('+84')) {
    cleaned = '0' + cleaned.slice(3);
  } else if (cleaned.startsWith('84') && cleaned.length === 11) {
    cleaned = '0' + cleaned.slice(2);
  }

  if (/^[35789]\d{8}$/.test(cleaned)) {
    cleaned = '0' + cleaned;
  }

  return VN_PHONE_REGEX.test(cleaned) ? cleaned : null;
}
