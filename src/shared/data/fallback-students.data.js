// Sources: docs/architecture/shared-core.md#3-srcshareddata-dữ-liệu-tĩnh-thuần-không-chứa-logic; docs/02_REQUIREMENTS.md#FR-014
import { isSafeUrl } from '../utils/media-url.js';

export const DEFAULT_STUDENT_FALLBACK_IMG = 'images/anh-bia.jpg';

export const topStudentLevelMeta = {
  'tieu-hoc': { label: 'Tiểu học', badge: 'bg-amber-100 text-amber-800' },
  thcs: { label: 'THCS', badge: 'bg-blue-100 text-blue-800' },
  thpt: { label: 'THPT', badge: 'bg-emerald-100 text-emerald-800' }
};

export const defaultTopStudents = [
  {
    id: 'hs-sample-1',
    level: 'tieu-hoc',
    name: 'Bé Bảo Châu',
    school: 'Tiểu học Bình Hưng Hòa – Bình Tân',
    score: '920',
    scoreLabel: 'IC3 Spark',
    achievement: 'Đạt 920/1000 điểm chứng chỉ Tin học Quốc tế IC3 Spark ngay lần thi đầu tiên (dữ liệu mẫu — có thể thay bằng học sinh thật trong trang Admin).',
    image: 'images/thuc-hanh-ic3.jpg',
    fallbackImg: DEFAULT_STUDENT_FALLBACK_IMG
  },
  {
    id: 'hs-sample-2',
    level: 'thcs',
    name: 'Hoàng Nam',
    school: 'THCS Tân Bình – TP.HCM',
    score: '9.5',
    scoreLabel: 'Toán HK1',
    achievement: 'Bứt phá điểm số môn Toán và KHTN nhờ lộ trình kèm sát tại Trung Tâm ABC (dữ liệu mẫu — có thể thay bằng học sinh thật trong trang Admin).',
    image: 'images/lop-hoc.jpg',
    fallbackImg: DEFAULT_STUDENT_FALLBACK_IMG
  },
  {
    id: 'hs-sample-3',
    level: 'thpt',
    name: 'Minh Khôi',
    school: 'THPT Bình Tân – TP.HCM',
    score: '9.0+',
    scoreLabel: 'Lý • Toán',
    achievement: 'Thành tích xuất sắc trong kỳ kiểm tra học kỳ khối THPT (dữ liệu mẫu — có thể thay bằng học sinh thật trong trang Admin).',
    image: 'images/anh-bia.jpg',
    fallbackImg: DEFAULT_STUDENT_FALLBACK_IMG
  }
];

/**
 * Normalize a Supabase `top_students` row into the UI view-model with safe defaults.
 */
export function normalizeStudentRow(row = {}) {
  const rawLevel = String(row.level || '').trim();
  const level = Object.hasOwn(topStudentLevelMeta, rawLevel) ? rawLevel : 'tieu-hoc';
  const rawImg = typeof row.image_url === 'string' ? row.image_url.trim() : '';
  const image = rawImg && isSafeUrl(rawImg) ? rawImg : DEFAULT_STUDENT_FALLBACK_IMG;

  return {
    id: `hs-db-${row.id}`,
    level,
    name: String(row.name || '').trim(),
    school: String(row.school || '').trim(),
    score: String(row.score || '').trim(),
    scoreLabel: String(row.score_label || '').trim(),
    achievement: String(row.achievement || '').trim(),
    image,
    fallbackImg: DEFAULT_STUDENT_FALLBACK_IMG
  };
}
