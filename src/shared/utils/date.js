// Sources: docs/architecture/shared-core.md#4-srcsharedutils-hàm-thuần-dùng-chung; docs/database/schema.md#1-bảng-news_posts
export function formatNewsDate(isoString) {
  if (!isoString) return 'Mới cập nhật';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return 'Mới cập nhật';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatEventDateTime(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes} - ${day}/${month}/${year}`;
}

/**
 * Compute automatic event status badge from `post.status` and `post.event_date`.
 */
export function getEventBadge(post, now = new Date()) {
  if (!post || post.status === 'draft') return null;

  if (post.status === 'ended') {
    return {
      key: 'ended',
      label: 'Đã kết thúc',
      badgeClass: 'bg-slate-200 text-slate-700'
    };
  }

  if (post.event_date) {
    const eventTime = new Date(post.event_date).getTime();
    const nowTime = now instanceof Date ? now.getTime() : new Date(now).getTime();
    if (!Number.isNaN(eventTime) && !Number.isNaN(nowTime)) {
      if (eventTime < nowTime) {
        return {
          key: 'ended',
          label: 'Đã kết thúc',
          badgeClass: 'bg-slate-200 text-slate-700'
        };
      }
      return {
        key: 'upcoming',
        label: 'Sắp diễn ra',
        badgeClass: 'bg-emerald-100 text-emerald-800'
      };
    }
  }

  return null;
}
