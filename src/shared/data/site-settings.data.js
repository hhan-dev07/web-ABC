// Sources: docs/architecture/shared-core.md#3-srcshareddata-dữ-liệu-tĩnh-thuần-không-chứa-logic; docs/02_REQUIREMENTS.md#FR-016
import { APP_LINKS, HOTLINE, ZALO_URL } from '../config/env.js';
import { faqKnowledgeBase } from './faq.data.js';
import { programData } from './programs.data.js';
import { isSafeUrl } from '../utils/media-url.js';

export const SITE_SETTING_KEYS = {
  PAGE_INFO: 'page_info',
  PROGRAMS: 'programs',
  SOCIAL_PROOF: 'facilities_testimonials',
  FAQ: 'chatbox_faq'
};

export const DEFAULT_PAGE_INFO = {
  brandName: 'Trung Tâm ABC',
  slogan: 'Dạy Thành Tâm · Học Thành Tài',
  heroEyebrow: 'Tuyển sinh 2026 · Bình Tân, TP.HCM',
  heroHeadline: 'Nền tảng vững chắc từ nét chữ đẹp đến tư duy toàn diện',
  heroHighlight: 'nét chữ đẹp',
  heroSubtitle:
    'Luyện chữ đẹp chuẩn Sư phạm, bồi dưỡng văn hóa Lớp 1–12 và năng khiếu quốc tế IC3 — sĩ số nhỏ, theo dõi tiến độ mỗi buổi qua ứng dụng ABC Learning Hub.',
  heroMainImage: 'images/anh-bia.jpg',
  heroMainCaption: 'Rèn nét chữ thanh đậm, bồi đắp nhân cách và tư duy vững vàng.',
  heroSubImage: 'images/ren-chu.jpg',
  heroSubEyebrow: 'Thế mạnh truyền thống',
  heroSubTitle: 'Luyện chữ & chỉnh tư thế',
  heroStats: [
    { value: '10.000+', label: 'Học viên đã đồng hành' },
    { value: '22+', label: 'Năm kinh nghiệm giảng dạy' },
    { value: '8–12', label: 'Học viên mỗi lớp' }
  ],
  achievementStats: [
    { value: '120+', label: 'Giải Vở sạch chữ đẹp cấp Quận & Thành phố' },
    { value: '94%', label: 'Học sinh đạt điểm Giỏi Toán – Văn – Anh – KHTN' },
    { value: '99%', label: 'Tỷ lệ đỗ chứng chỉ Tin học Quốc tế IC3 lần đầu' },
    { value: '45+', label: 'Huy chương giải Cờ vua & Võ thuật thiếu nhi' }
  ],
  hotlineDisplay: '090 3932858',
  hotlineTel: HOTLINE,
  zaloUrl: ZALO_URL,
  email: 'tuyensinhabc.edu@gmail.com',
  address: '54 Đ. Liên Khu 5-6, Bình Hưng Hòa B, Quận Bình Tân, TP.HCM',
  workingHours: 'Thứ 2 – Chủ Nhật: 07:30 – 21:00',
  facebookUrl: 'https://www.facebook.com/share/1Jk7n5AHp7/?mibextid=wwXIfr',
  tiktokUrl: 'https://www.tiktok.com/@minh29031983?is_from_webapp=1&sender_device=pc',
  mapUrl:
    'https://maps.google.com/?q=54+Đường+Liên+Khu+5-6,+Bình+Hưng+Hòa+B,+Bình+Tân,+Hồ+Chí+Minh',
  chPlayUrl: APP_LINKS.chPlay,
  appStoreUrl: APP_LINKS.appStore
};

export const DEFAULT_FACILITIES = [
  {
    image: 'images/lop-hoc.jpg',
    title: 'Phòng học chống gù & ánh sáng chống cận',
    desc: 'Không gian lớp học tiêu chuẩn cho học sinh Tiểu học & THCS'
  },
  {
    image: 'images/thuc-hanh-ic3.jpg',
    title: 'Phòng máy thực hành Tin học Quốc tế IC3',
    desc: 'Máy tính cấu hình cao phục vụ thực hành IC3 Spark & GS6'
  },
  {
    image: 'images/ban-tu-van.jpg',
    title: 'Sảnh chờ phụ huynh & bàn tư vấn lộ trình',
    desc: 'Khu vực đón tiếp thoáng mát, hỗ trợ trao đổi lộ trình học'
  }
];

export const DEFAULT_TESTIMONIALS = [
  {
    tag: 'Luyện Chữ Đẹp',
    quote:
      'Trước đây bé Min viết chữ rất ẩu và hay cúi sát bàn. Sau 3 tháng học thầy Thắng ở ABC, con ngồi thẳng lưng hơn hẳn, nét chữ đều tăm tắp và đạt giải Vở sạch chữ đẹp của trường.',
    parentName: 'Chị Thu Hương',
    parentMeta: 'Phụ huynh bé Gia Minh · Lớp 3, Bình Tân',
    initials: 'TH'
  },
  {
    tag: 'Toán & Tiếng Anh',
    quote:
      'Con trai mình học lớp 8 từng rất ngại Toán và KHTN. Nhờ thầy cô hệ thống lại nền tảng và theo dõi bài tập qua App ABC Learning Hub, học kỳ vừa rồi con tăng từ 6.2 lên 8.8 điểm.',
    parentName: 'Anh Minh Tuấn',
    parentMeta: 'Phụ huynh bé Hoàng Nam · Lớp 8, Tân Bình',
    initials: 'MT'
  },
  {
    tag: 'IC3 & Cờ vua',
    quote:
      'Cuối tuần bé học IC3 Spark buổi sáng và Cờ vua buổi chiều tại ABC. Con vừa đỗ chứng chỉ IC3 với 920/1000 điểm, lại rèn được tính điềm tĩnh và tập trung hơn hẳn.',
    parentName: 'Chị Ngọc Lan',
    parentMeta: 'Phụ huynh bé Bảo Châu · Lớp 5, Bình Tân',
    initials: 'NL'
  }
];

export const PROGRAM_EDITOR_OPTIONS = [
  { key: 'luyen-chu', label: 'Luyện chữ đẹp & Tiền Tiểu học', group: 'luyen-chu' },
  { key: 'tieu-hoc', label: 'Tiểu học (Lớp 1–5)', group: 'tieu-hoc' },
  { key: 'van-hoa-6-9', label: 'Văn hóa THCS (Lớp 6–9)', group: 'van-hoa-6-9' },
  { key: 'luyen-thi-thpt', label: 'Luyện thi THPT (Lớp 10–12)', group: 'luyen-thi-thpt' },
  { key: 'nang-khieu-ic3:co-vua', label: 'Năng khiếu · Cờ vua', group: 'nang-khieu-ic3', subKey: 'co-vua' },
  { key: 'nang-khieu-ic3:vo-thuat', label: 'Năng khiếu · Võ thuật', group: 'nang-khieu-ic3', subKey: 'vo-thuat' },
  { key: 'nang-khieu-ic3:hoi-hoa', label: 'Năng khiếu · Hội họa', group: 'nang-khieu-ic3', subKey: 'hoi-hoa' },
  { key: 'nang-khieu-ic3:kick-boxing', label: 'Năng khiếu · Kickboxing / MMA', group: 'nang-khieu-ic3', subKey: 'kick-boxing' },
  { key: 'nang-khieu-ic3:tin-hoc-ic3', label: 'Năng khiếu · Tin học Quốc tế IC3', group: 'nang-khieu-ic3', subKey: 'tin-hoc-ic3' }
];

function safeText(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed || fallback;
}

function safeUrlOrFallback(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed && isSafeUrl(trimmed) ? trimmed : fallback;
}

function normalizeStatList(rawList, fallbackList) {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return fallbackList.map((item) => ({ ...item }));
  }
  return fallbackList.map((fallback, idx) => {
    const raw = rawList[idx] || {};
    return {
      value: safeText(raw.value, fallback.value),
      label: safeText(raw.label, fallback.label)
    };
  });
}

function buildInitials(name = '') {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'PH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function stripHtmlForEditor(html = '') {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

export function rowsToSettingsMap(rows = []) {
  const map = {};
  if (!Array.isArray(rows)) return map;
  for (const row of rows) {
    if (row && typeof row.key === 'string' && row.value && typeof row.value === 'object') {
      map[row.key] = row.value;
    } else if (row && typeof row.key === 'string' && Array.isArray(row.value)) {
      map[row.key] = row.value;
    }
  }
  return map;
}

export function mergePageInfo(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const rawTel = typeof src.hotlineTel === 'string'
    ? src.hotlineTel.replace(/[^\d+]/g, '')
    : '';

  return {
    brandName: safeText(src.brandName, DEFAULT_PAGE_INFO.brandName),
    slogan: safeText(src.slogan, DEFAULT_PAGE_INFO.slogan),
    heroEyebrow: safeText(src.heroEyebrow, DEFAULT_PAGE_INFO.heroEyebrow),
    heroHeadline: safeText(src.heroHeadline, DEFAULT_PAGE_INFO.heroHeadline),
    heroHighlight: safeText(src.heroHighlight, DEFAULT_PAGE_INFO.heroHighlight),
    heroSubtitle: safeText(src.heroSubtitle, DEFAULT_PAGE_INFO.heroSubtitle),
    heroMainImage: safeUrlOrFallback(src.heroMainImage, DEFAULT_PAGE_INFO.heroMainImage),
    heroMainCaption: safeText(src.heroMainCaption, DEFAULT_PAGE_INFO.heroMainCaption),
    heroSubImage: safeUrlOrFallback(src.heroSubImage, DEFAULT_PAGE_INFO.heroSubImage),
    heroSubEyebrow: safeText(src.heroSubEyebrow, DEFAULT_PAGE_INFO.heroSubEyebrow),
    heroSubTitle: safeText(src.heroSubTitle, DEFAULT_PAGE_INFO.heroSubTitle),
    heroStats: normalizeStatList(src.heroStats, DEFAULT_PAGE_INFO.heroStats),
    achievementStats: normalizeStatList(src.achievementStats, DEFAULT_PAGE_INFO.achievementStats),
    hotlineDisplay: safeText(src.hotlineDisplay, DEFAULT_PAGE_INFO.hotlineDisplay),
    hotlineTel: rawTel || DEFAULT_PAGE_INFO.hotlineTel,
    zaloUrl: safeUrlOrFallback(src.zaloUrl, DEFAULT_PAGE_INFO.zaloUrl),
    email: safeText(src.email, DEFAULT_PAGE_INFO.email),
    address: safeText(src.address, DEFAULT_PAGE_INFO.address),
    workingHours: safeText(src.workingHours, DEFAULT_PAGE_INFO.workingHours),
    facebookUrl: safeUrlOrFallback(src.facebookUrl, DEFAULT_PAGE_INFO.facebookUrl),
    tiktokUrl: safeUrlOrFallback(src.tiktokUrl, DEFAULT_PAGE_INFO.tiktokUrl),
    mapUrl: safeUrlOrFallback(src.mapUrl, DEFAULT_PAGE_INFO.mapUrl),
    chPlayUrl: safeUrlOrFallback(src.chPlayUrl, DEFAULT_PAGE_INFO.chPlayUrl),
    appStoreUrl: safeUrlOrFallback(src.appStoreUrl, DEFAULT_PAGE_INFO.appStoreUrl)
  };
}

export function mergeSocialProof(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};

  const facilities = Array.isArray(src.facilities)
    ? src.facilities
      .map((item) => {
        const title = typeof item?.title === 'string' ? item.title.trim() : '';
        const desc = typeof item?.desc === 'string' ? item.desc.trim() : '';
        const image = safeUrlOrFallback(item?.image, '');
        if (!title || !image) return null;
        return { title, desc, image };
      })
      .filter(Boolean)
    : [];

  const testimonials = Array.isArray(src.testimonials)
    ? src.testimonials
      .map((item) => {
        const quote = typeof item?.quote === 'string' ? item.quote.trim() : '';
        const parentName = typeof item?.parentName === 'string' ? item.parentName.trim() : '';
        if (!quote || !parentName) return null;
        const tag = safeText(item?.tag, 'Phụ huynh chia sẻ');
        const parentMeta = typeof item?.parentMeta === 'string' ? item.parentMeta.trim() : '';
        const initials = safeText(item?.initials, buildInitials(parentName)).slice(0, 2).toUpperCase();
        return { tag, quote, parentName, parentMeta, initials };
      })
      .filter(Boolean)
    : [];

  return {
    facilities: facilities.length > 0 ? facilities : DEFAULT_FACILITIES.map((item) => ({ ...item })),
    testimonials: testimonials.length > 0 ? testimonials : DEFAULT_TESTIMONIALS.map((item) => ({ ...item }))
  };
}

function mergeSingleProgram(base, override) {
  if (!override || typeof override !== 'object') {
    return {
      ...base,
      outcomes: Array.isArray(base.outcomes) ? [...base.outcomes] : []
    };
  }

  const outcomes = Array.isArray(override.outcomes)
    ? override.outcomes.map((line) => String(line || '').trim()).filter(Boolean)
    : (Array.isArray(base.outcomes) ? [...base.outcomes] : []);

  return {
    ...base,
    badge: safeText(override.badge, base.badge || ''),
    title: safeText(override.title, base.title || ''),
    description: safeText(override.description, base.description || ''),
    duration: safeText(override.duration, base.duration || ''),
    curriculum: safeText(override.curriculum, base.curriculum || ''),
    schedule: typeof override.schedule === 'string' ? override.schedule.trim() : (base.schedule || ''),
    image: safeUrlOrFallback(override.image, base.image || ''),
    outcomes: outcomes.length > 0 ? outcomes : (Array.isArray(base.outcomes) ? [...base.outcomes] : [])
  };
}

export function mergeProgramsData(basePrograms = programData, overrides = {}) {
  const safeOverrides = overrides && typeof overrides === 'object' ? overrides : {};
  const merged = {};

  for (const [key, base] of Object.entries(basePrograms)) {
    if (base.subPrograms) {
      const mergedSubs = {};
      for (const [subKey, subBase] of Object.entries(base.subPrograms)) {
        mergedSubs[subKey] = mergeSingleProgram(subBase, safeOverrides[`${key}:${subKey}`]);
      }
      merged[key] = { ...base, subPrograms: mergedSubs };
    } else {
      merged[key] = mergeSingleProgram(base, safeOverrides[key]);
    }
  }

  return merged;
}

export function normalizeFaqList(rawList, fallbackList = faqKnowledgeBase) {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return fallbackList;
  }

  const cleaned = rawList
    .map((item, idx) => {
      const shortLabel = typeof item?.shortLabel === 'string' ? item.shortLabel.trim() : '';
      const question = typeof item?.question === 'string' ? item.question.trim() : shortLabel;
      const answer = typeof item?.answer === 'string' ? item.answer.trim() : '';
      if (!shortLabel || !answer) return null;

      const keywords = Array.isArray(item.keywords)
        ? item.keywords.map((k) => String(k || '').trim().toLowerCase()).filter(Boolean)
        : String(item.keywords || '')
          .split(',')
          .map((k) => k.trim().toLowerCase())
          .filter(Boolean);

      return {
        id: safeText(item.id, `faq_custom_${idx + 1}`),
        shortLabel,
        question: question || shortLabel,
        answer,
        keywords,
        isPlainText: true
      };
    })
    .filter(Boolean);

  return cleaned.length > 0 ? cleaned : fallbackList;
}
