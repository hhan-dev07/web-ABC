// Sources: docs/architecture/shared-core.md#3-srcshareddata-dữ-liệu-tĩnh-thuần-không-chứa-logic; docs/02_REQUIREMENTS.md#FR-015
import { isSafeUrl } from '../utils/media-url.js';

/**
 * Normalize a Supabase `announcements` row into a safe view-model for public rendering.
 */
export function normalizeAnnouncementRow(row = {}) {
  const rawCtaLink = typeof row.cta_link === 'string' ? row.cta_link.trim() : '';
  const isAnchorLink = /^#[A-Za-z0-9_-]+$/.test(rawCtaLink);
  const ctaLink = isAnchorLink || (rawCtaLink && isSafeUrl(rawCtaLink))
    ? rawCtaLink
    : '#dang-ky-form';

  const rawImg = typeof row.image_url === 'string' ? row.image_url.trim() : '';
  const imageUrl = rawImg && isSafeUrl(rawImg) ? rawImg : '';

  const parsedSort = Number(row.sort_order);
  const sortOrder = row.sort_order !== null && row.sort_order !== undefined && row.sort_order !== '' && Number.isFinite(parsedSort)
    ? parsedSort
    : 1;

  return {
    id: row.id,
    badge: String(row.badge || '').trim() || 'Sắp diễn ra',
    title: String(row.title || '').trim(),
    eventTime: String(row.event_time || '').trim(),
    summary: String(row.summary || '').trim(),
    content: String(row.content || '').trim(),
    ctaLabel: String(row.cta_label || '').trim() || 'Đăng ký tham gia ngay',
    ctaLink,
    imageUrl,
    filePath: typeof row.file_path === 'string' ? row.file_path.trim() : '',
    isActive: row.is_active === undefined ? true : Boolean(row.is_active),
    sortOrder
  };
}
