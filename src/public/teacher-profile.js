// Sources: origin/huuandev:js/pages/teacher.page.js; docs/02_REQUIREMENTS.md#FR-003
import '../shared/styles/main.css';
import { TeachersAPI } from '../shared/api/teachers.api.js';
import { defaultStaticTeachers, mapTeacherTheme, parseTeacherHighlights } from '../shared/data/fallback-teachers.data.js';
import { bindEscapeToClose, closeModal, escapeAttr, escapeHtml, openModal } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';

const PROFILE_CAT_LABELS = {
  'chu-dep': 'Luyện chữ đẹp & Tiểu học',
  'van-hoa': 'Văn hóa (Toán – Văn – Anh – Lý)',
  'nang-khieu': 'Tin học IC3 & Năng khiếu',
  'tro-giang': 'Trợ giảng'
};

function mapProfileTeacherFromDb(row) {
  const theme = mapTeacherTheme(row.category);
  const highlights = parseTeacherHighlights(row.highlights);
  const galleryImages = Array.isArray(row.gallery_images)
    ? row.gallery_images
        .map((item) => (typeof item === 'string' ? { url: item, caption: '' } : item))
        .filter((item) => item && item.url && isSafeUrl(item.url))
    : [];

  return {
    id: `gv-db-${row.id}`,
    category: row.category || 'chu-dep',
    subjectLabel: row.subject_label || '',
    badge: row.badge || 'Giáo viên ABC',
    name: row.name || '',
    degree: row.degree || '',
    summary: row.summary || '',
    bio: row.bio || '',
    quote: row.quote || '',
    isPinned: Boolean(row.is_pinned),
    highlights,
    galleryImages,
    image: row.image_url && isSafeUrl(row.image_url) ? row.image_url : theme.fallbackImg,
    fallbackImg: theme.fallbackImg
  };
}

function getProfileHighlights(teacher) {
  if (Array.isArray(teacher.highlights) && teacher.highlights.length > 0) {
    return teacher.highlights.slice(0, 4);
  }
  const items = [];
  if (teacher.badge) items.push(teacher.badge);
  if (teacher.degree) items.push(teacher.degree);
  if (teacher.subjectLabel) items.push(teacher.subjectLabel);
  if (teacher.summary) items.push(teacher.summary);
  return items.slice(0, 4);
}

function splitHighlightForCard(line) {
  const raw = String(line || '').trim();
  const sepMatch = raw.match(/^(.{2,32}?)\s*(?:–|-|•|:)\s+(.+)$/);
  if (sepMatch) {
    return { title: sepMatch[1].trim(), detail: sepMatch[2].trim() };
  }
  const words = raw.split(/\s+/);
  if (words.length >= 4) {
    return { title: words.slice(0, 2).join(' '), detail: words.slice(2).join(' ') };
  }
  return { title: raw, detail: '' };
}

function openGalleryLightbox(url, caption) {
  if (!isSafeUrl(url)) return;
  const modal = document.getElementById('gallery-lightbox');
  const img = document.getElementById('lightbox-img');
  const cap = document.getElementById('lightbox-caption');
  if (!modal || !img) return;
  img.src = url;
  img.alt = caption || 'Khoảnh khắc lớp học Trung Tâm ABC';
  if (cap) cap.textContent = caption || '';
  openModal(modal, { lockScroll: true });
}

function closeGalleryLightbox() {
  closeModal(document.getElementById('gallery-lightbox'), { unlockScroll: true });
}

function renderTeacherProfile(teacher, allTeachers) {
  document.title = `${teacher.name} — Đội ngũ Giáo viên | TRUNG TÂM ABC`;

  const imgEl = document.getElementById('profile-image');
  if (imgEl) {
    imgEl.src = teacher.image || teacher.fallbackImg;
    imgEl.alt = teacher.name;
    imgEl.dataset.fallbackSrc = teacher.fallbackImg;
  }

  const badgeText = document.getElementById('profile-badge-text');
  if (badgeText) badgeText.textContent = teacher.badge || 'Giáo viên ABC';

  const catPill = document.getElementById('profile-category-pill');
  if (catPill) catPill.textContent = PROFILE_CAT_LABELS[teacher.category] || 'Trung Tâm ABC';

  const nameEl = document.getElementById('profile-name');
  if (nameEl) nameEl.textContent = teacher.name;

  const subEl = document.getElementById('profile-subtitle');
  if (subEl) subEl.textContent = [teacher.subjectLabel, teacher.degree].filter(Boolean).join(' • ');

  const quoteWrap = document.getElementById('profile-quote-wrap');
  const quoteEl = document.getElementById('profile-quote');
  const quoteText = (teacher.quote || teacher.summary || '').trim();
  if (quoteText && quoteEl && quoteWrap) {
    quoteEl.textContent = quoteText;
    quoteWrap.classList.remove('hidden');
  } else if (quoteWrap) {
    quoteWrap.classList.add('hidden');
  }

  const highlights = getProfileHighlights(teacher);
  const icons = ['fa-solid fa-award', 'fa-solid fa-graduation-cap', 'fa-solid fa-star', 'fa-solid fa-heart'];
  const hlGrid = document.getElementById('profile-highlights-grid');
  if (hlGrid) {
    const colsClass = highlights.length <= 2
      ? 'lg:grid-cols-2'
      : (highlights.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4');
    hlGrid.className = `grid grid-cols-1 sm:grid-cols-2 ${colsClass} gap-5 lg:gap-0 lg:divide-x lg:divide-slate-200/80`;
    hlGrid.innerHTML = highlights.map((line, i) => {
      const parsed = splitHighlightForCard(line);
      return `
        <div class="flex items-start gap-3 lg:px-5">
          <div class="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/70 text-[#DC2626] flex items-center justify-center shrink-0 mt-0.5">
            <i class="${icons[i % icons.length]} text-sm"></i>
          </div>
          <div class="min-w-0">
            <p class="font-display font-extrabold text-sm text-[#451A03] leading-snug">${escapeHtml(parsed.title)}</p>
            ${parsed.detail ? `<p class="text-xs text-slate-500 mt-0.5 leading-snug">${escapeHtml(parsed.detail)}</p>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  const bioWrap = document.getElementById('profile-bio-wrap');
  const toggleBtn = document.getElementById('profile-bio-toggle');
  const toggleText = document.getElementById('profile-bio-toggle-text');
  const toggleIcon = document.getElementById('profile-bio-toggle-icon');

  const paragraphs = String(teacher.bio || teacher.summary || '')
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  let expanded = false;
  const maxCollapsed = 3;

  function renderBio() {
    if (!bioWrap) return;
    const shown = expanded ? paragraphs : paragraphs.slice(0, maxCollapsed);
    bioWrap.innerHTML = shown.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
    if (toggleBtn && toggleText && toggleIcon) {
      if (paragraphs.length > maxCollapsed) {
        toggleBtn.classList.remove('hidden');
        toggleText.textContent = expanded ? 'Thu gọn' : 'Xem thêm';
        toggleIcon.className = expanded ? 'fa-solid fa-chevron-up text-xs' : 'fa-solid fa-chevron-down text-xs';
      } else {
        toggleBtn.classList.add('hidden');
      }
    }
  }
  renderBio();
  toggleBtn?.addEventListener('click', () => {
    expanded = !expanded;
    renderBio();
  });

  const gallery = Array.isArray(teacher.galleryImages) ? teacher.galleryImages.filter((g) => g && g.url) : [];
  const gGrid = document.getElementById('profile-gallery-grid');
  const gEmpty = document.getElementById('profile-gallery-empty');

  if (gGrid && gEmpty) {
    if (gallery.length > 0) {
      gEmpty.classList.add('hidden');
      gGrid.classList.remove('hidden');
      gGrid.innerHTML = gallery.map((item, idx) => {
        const safeUrl = escapeAttr(item.url);
        const safeCaption = escapeHtml(item.caption || `Khoảnh khắc lớp học của ${teacher.name}`);
        const featuredClass = gallery.length >= 4 && idx === 0
          ? 'sm:col-span-2 lg:col-span-2 lg:row-span-2 aspect-[4/3] lg:aspect-auto'
          : 'aspect-[4/3]';
        return `
          <button type="button"
            data-gallery-url="${safeUrl}"
            data-gallery-caption="${escapeAttr(item.caption || `Khoảnh khắc lớp học của ${teacher.name}`)}"
            class="group relative ${featuredClass} rounded-2xl overflow-hidden bg-amber-100 border border-amber-200/70 shadow-card hover:shadow-soft transition-all text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#DC2626]">
            <img src="${safeUrl}" alt="${safeCaption}" loading="lazy"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-3.5 opacity-90 group-hover:opacity-100 transition-opacity">
              <p class="text-xs sm:text-sm font-medium text-white line-clamp-2">${safeCaption}</p>
            </div>
          </button>
        `;
      }).join('');
    } else {
      gGrid.innerHTML = '';
      gGrid.classList.add('hidden');
      gEmpty.classList.remove('hidden');
    }
  }

  const others = allTeachers.filter((t) => String(t.id) !== String(teacher.id)).slice(0, 4);
  const otherGrid = document.getElementById('other-teachers-grid');
  if (otherGrid) {
    otherGrid.innerHTML = others.map((t) => {
      const safeImg = escapeAttr(t.image || t.fallbackImg);
      const safeFallback = escapeAttr(t.fallbackImg);
      return `
        <a href="teacher.html?id=${encodeURIComponent(t.id)}"
          class="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-soft hover:-translate-y-1 transition-all flex flex-col">
          <div class="aspect-[3/4] w-full bg-amber-50 overflow-hidden">
            <img src="${safeImg}" data-fallback-src="${safeFallback}"
              alt="${escapeAttr(t.name)}" class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
          </div>
          <div class="p-3 min-w-0">
            <h3 class="font-display font-extrabold text-sm text-[#451A03] group-hover:text-[#DC2626] truncate">${escapeHtml(t.name)}</h3>
            <p class="text-[11px] text-slate-500 truncate mt-0.5">${escapeHtml(t.subjectLabel)}</p>
          </div>
        </a>
      `;
    }).join('');
  }

  document.getElementById('profile-loading')?.classList.add('hidden');
  document.getElementById('profile-not-found')?.classList.add('hidden');
  document.getElementById('profile-content')?.classList.remove('hidden');
}

async function initTeacherProfilePage() {
  const params = new URLSearchParams(window.location.search);
  const requestedId = (params.get('id') || '').trim();

  document.addEventListener('error', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    const fallback = target.dataset.fallbackSrc;
    if (fallback && target.src !== fallback) {
      target.removeAttribute('data-fallback-src');
      target.src = fallback;
    }
  }, true);

  document.getElementById('profile-gallery-grid')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-gallery-url]');
    if (btn) openGalleryLightbox(btn.dataset.galleryUrl, btn.dataset.galleryCaption);
  });
  document.getElementById('lightbox-close-btn')?.addEventListener('click', closeGalleryLightbox);
  document.getElementById('gallery-lightbox')?.addEventListener('click', (e) => {
    if (e.target.id === 'gallery-lightbox') closeGalleryLightbox();
  });
  bindEscapeToClose(() => [closeGalleryLightbox]);

  let allTeachers = [];
  try {
    const { data, error } = await TeachersAPI.getAll();
    if (!error && Array.isArray(data)) {
      allTeachers = data.map(mapProfileTeacherFromDb);
    }
  } catch (err) {
    console.warn('[teacher-profile] Không tải được giáo viên từ Supabase:', err);
  }
  allTeachers = [...allTeachers, ...defaultStaticTeachers];

  let found = null;
  if (requestedId === 'gv-leader') {
    found = allTeachers.find((t) => t.isPinned) || allTeachers[0];
  } else if (requestedId) {
    found = allTeachers.find((t) => String(t.id) === requestedId);
  } else {
    found = allTeachers[0];
  }

  if (!found) {
    document.getElementById('profile-loading')?.classList.add('hidden');
    openModal(document.getElementById('profile-not-found'));
    return;
  }

  renderTeacherProfile(found, allTeachers);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTeacherProfilePage);
} else {
  initTeacherProfilePage();
}
