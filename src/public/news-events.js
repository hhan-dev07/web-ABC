// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-004; origin/huuandev:js/modules/news.module.js
import { NewsAPI } from '../shared/api/news.api.js';
import { ZALO_URL } from '../shared/config/env.js';
import { defaultStaticNewsPosts, newsCategoryMeta } from '../shared/data/fallback-news.data.js';
import { formatEventDateTime, formatNewsDate, getEventBadge } from '../shared/utils/date.js';
import { closeModal, escapeAttr, escapeHtml, openModal } from '../shared/utils/dom.js';
import { buildNewsMediaHTML } from '../shared/utils/media-url.js';
import { animateActivePill, animateModalOpen } from './animations.js';

const ACTIVE_FILTER_CLASS =
  'news-filter-btn shrink-0 whitespace-nowrap px-2.5 sm:px-6 py-2 rounded-full text-[11px] sm:text-sm font-extrabold bg-white text-[#DC2626] shadow-sm border border-slate-200/80 transition-all cursor-pointer';
const INACTIVE_FILTER_CLASS =
  'news-filter-btn shrink-0 whitespace-nowrap px-2.5 sm:px-6 py-2 rounded-full text-[11px] sm:text-sm font-bold text-slate-500 hover:text-[#451A03] border border-transparent transition-all cursor-pointer';

const NEWS_INITIAL_LIMIT = 3;

let newsPosts = [...defaultStaticNewsPosts];
let currentNewsFilter = 'su-kien';
let lastSelectedNewsCategory = 'su-kien';
let isNewsExpanded = false;
let newsModalEl = null;

function renderNewsSkeleton(count = 3) {
  const grid = document.getElementById('news-grid');
  if (!grid) return;

  grid.innerHTML = Array.from({ length: count })
    .map(
      () => `
      <div class="flex-none min-w-0 snap-start w-[82vw] max-w-[340px] sm:w-[320px] lg:w-auto flex flex-col gap-3" aria-hidden="true">
        <div class="aspect-[16/10] w-full rounded-2xl skeleton-shimmer"></div>
        <div class="h-5 w-24 rounded-lg skeleton-shimmer"></div>
        <div class="h-5 w-4/5 rounded-lg skeleton-shimmer"></div>
      </div>
    `
    )
    .join('');
}

function prioritizePosts(list) {
  return [...list].sort((a, b) => Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)));
}

function updateNewsMoreButton(filteredCount) {
  const wrap = document.getElementById('news-more-wrap');
  const label = document.getElementById('news-more-label');
  const icon = document.getElementById('news-more-icon');
  if (!wrap || !label || !icon) return;

  const totalAll = newsPosts.filter((item) => item.status !== 'draft').length;
  if (totalAll === 0) {
    wrap.className = 'mt-9 text-center hidden';
    return;
  }

  if (isNewsExpanded) {
    wrap.className = 'mt-9 text-center block';
    label.textContent = 'Thu gọn';
    icon.className = 'fa-solid fa-chevron-up text-[11px] text-slate-400 transition-transform';
    return;
  }

  const visibleCount = Math.min(filteredCount, NEWS_INITIAL_LIMIT);
  if (totalAll > visibleCount) {
    wrap.className = 'mt-9 text-center block';
    label.textContent = 'Xem tất cả';
    icon.className = 'fa-solid fa-chevron-down text-[11px] text-slate-400 transition-transform';
  } else {
    wrap.className = 'mt-9 text-center hidden';
  }
}

function syncNewsFilterStyles(filterKey) {
  document.querySelectorAll('.news-filter-btn').forEach((btn) => {
    btn.className = INACTIVE_FILTER_CLASS;
  });
  const activeBtn = document.getElementById(`news-filter-${filterKey}`);
  if (activeBtn) {
    activeBtn.className = ACTIVE_FILTER_CLASS;
    animateActivePill(activeBtn);
  }
}

export function renderNewsCards(filterKey = currentNewsFilter) {
  const grid = document.getElementById('news-grid');
  if (!grid) return;

  const visible = newsPosts.filter((item) => item.status !== 'draft');
  const filtered = filterKey === 'all'
    ? visible
    : visible.filter((item) => item.category === filterKey);

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="w-full md:col-span-2 lg:col-span-3 shrink-0 text-center py-12 bg-[#FFFBEB] rounded-3xl border border-amber-200 px-6">
        <p class="text-slate-600 font-medium">Hiện chưa có bài viết nào trong danh mục này.</p>
      </div>
    `;
    grid.scrollLeft = 0;
    updateNewsMoreButton(0);
    return;
  }

  const visiblePosts = isNewsExpanded ? filtered : filtered.slice(0, NEWS_INITIAL_LIMIT);

  grid.innerHTML = visiblePosts
    .map((post) => {
      const meta = newsCategoryMeta[post.category] || newsCategoryMeta['su-kien'];
      const eventBadge = getEventBadge(post);
      const formattedEventDate = formatEventDateTime(post.event_date);
      const locationText = String(post.location || '').trim();
      const mediaHtml = buildNewsMediaHTML(post.image, post.fallbackImg, post.title, false);

      return `
        <article
          data-news-detail="${escapeAttr(post.id)}"
          role="button"
          tabindex="0"
          class="flex-none min-w-0 snap-start w-[82vw] max-w-[340px] sm:w-[320px] lg:w-auto flex flex-col group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#DC2626] rounded-2xl"
        >
          <div class="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-100 shadow-sm group-hover:shadow-md transition-shadow duration-300">
            ${mediaHtml}
            ${
              post.is_featured || eventBadge
                ? `<div class="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 pointer-events-none">
                    ${post.is_featured ? '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#451A03]/90 text-[#FDE68A] inline-flex items-center gap-1"><i class="fa-solid fa-star text-[9px]"></i>Nổi bật</span>' : ''}
                    ${eventBadge ? `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/95 text-[#451A03] shadow-sm">${escapeHtml(eventBadge.label)}</span>` : ''}
                  </div>`
                : ''
            }
          </div>
          <div class="pt-3.5 space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="inline-block px-3 py-1 rounded-lg border border-slate-200/90 bg-white text-[11px] font-medium uppercase tracking-wider text-slate-600">
                ${escapeHtml(meta.label)}
              </span>
              <span class="text-[11px] text-slate-400">${escapeHtml(post.date)}</span>
            </div>
            <h3 class="font-sans font-semibold text-[15px] sm:text-base text-slate-800 group-hover:text-[#DC2626] transition-colors line-clamp-2 leading-relaxed">
              ${escapeHtml(post.title)}
            </h3>
            ${
              formattedEventDate || locationText
                ? `<p class="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                    ${formattedEventDate ? `<span class="inline-flex items-center gap-1"><i class="fa-regular fa-clock text-[#F97316]"></i>${escapeHtml(formattedEventDate)}</span>` : ''}
                    ${locationText ? `<span class="inline-flex items-center gap-1 truncate max-w-full"><i class="fa-solid fa-location-dot text-[#F97316]"></i>${escapeHtml(locationText)}</span>` : ''}
                  </p>`
                : ''
            }
          </div>
        </article>
      `;
    })
    .join('');

  grid.scrollLeft = 0;
  updateNewsMoreButton(filtered.length);
}

export function filterNews(filterKey) {
  const nextFilter = filterKey || 'su-kien';
  currentNewsFilter = nextFilter;
  if (nextFilter !== 'all') lastSelectedNewsCategory = nextFilter;
  isNewsExpanded = false;
  syncNewsFilterStyles(nextFilter);
  renderNewsCards(nextFilter);
}

export function toggleMoreNews() {
  if (!isNewsExpanded) {
    if (currentNewsFilter !== 'all') lastSelectedNewsCategory = currentNewsFilter;
    currentNewsFilter = 'all';
    isNewsExpanded = true;
    syncNewsFilterStyles('all');
    renderNewsCards('all');
  } else {
    isNewsExpanded = false;
    currentNewsFilter = lastSelectedNewsCategory || 'su-kien';
    syncNewsFilterStyles(currentNewsFilter);
    renderNewsCards(currentNewsFilter);
    document.getElementById('tin-tuc')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function openNewsDetail(postId) {
  const post = newsPosts.find((item) => item.id === postId);
  if (!post || !newsModalEl) return;

  const body = document.getElementById('news-detail-body');
  if (!body) return;

  const meta = newsCategoryMeta[post.category] || newsCategoryMeta['su-kien'];
  const eventBadge = getEventBadge(post);
  const formattedEventDate = formatEventDateTime(post.event_date);
  const locationText = String(post.location || '').trim();

  const paragraphs = String(post.content || '')
    .split('\n')
    .filter((p) => p.trim() !== '')
    .map((p) => `<p class="text-sm sm:text-base text-slate-700 leading-relaxed">${escapeHtml(p.trim())}</p>`)
    .join('');

  body.innerHTML = `
    <div class="aspect-[16/9] w-full overflow-hidden bg-amber-50">
      ${buildNewsMediaHTML(post.image, post.fallbackImg, post.title, true)}
    </div>
    <div class="p-6 sm:p-8 space-y-4">
      <div class="flex flex-wrap items-center gap-2">
        <span class="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 border border-amber-200 text-[#DC2626]">${escapeHtml(meta.label)}</span>
        ${post.is_featured ? '<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-[#451A03] text-[#FDE68A]"><i class="fa-solid fa-star text-[10px] mr-1"></i>Nổi bật</span>' : ''}
        ${eventBadge ? `<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">${escapeHtml(eventBadge.label)}</span>` : ''}
        <span class="text-xs text-slate-500 font-medium">${escapeHtml(post.date)}</span>
        <span class="text-xs text-slate-500 font-medium">· ${escapeHtml(post.author)}</span>
      </div>
      <h3 class="font-display font-extrabold text-xl sm:text-2xl text-[#451A03] leading-snug">${escapeHtml(post.title)}</h3>
      ${
        formattedEventDate || locationText
          ? `
        <div class="p-4 rounded-2xl bg-[#FFFBEB] border border-amber-200/80 space-y-1.5 text-sm text-[#451A03]">
          ${formattedEventDate ? `<p class="flex items-center gap-2 font-semibold"><i class="fa-regular fa-clock text-[#F97316]"></i><span>Thời gian: ${escapeHtml(formattedEventDate)}</span></p>` : ''}
          ${locationText ? `<p class="flex items-start gap-2 text-slate-700"><i class="fa-solid fa-location-dot text-[#F97316] mt-0.5"></i><span>Địa điểm: ${escapeHtml(locationText)}</span></p>` : ''}
        </div>
      `
          : ''
      }
      <div class="space-y-3 pt-2 border-t border-slate-100">
        ${paragraphs}
      </div>
      <div class="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <a href="${escapeAttr(ZALO_URL)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 bg-[#0068FF] hover:bg-[#0054CC] text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-colors">
          <span class="w-4 h-4 rounded-full bg-white text-[#0068FF] text-[9px] font-bold flex items-center justify-center">Z</span>
          <span>Hỏi thêm qua Zalo</span>
        </a>
        <a href="#dang-ky-form" data-action="close-news-modal" class="inline-flex items-center gap-2 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-colors">
          <span>Đăng ký học ngay</span>
          <i class="fa-solid fa-arrow-right text-xs"></i>
        </a>
      </div>
    </div>
  `;

  openModal(newsModalEl, { lockScroll: true });
  animateModalOpen(newsModalEl);
}

export function closeNewsDetailModal() {
  if (!newsModalEl || newsModalEl.classList.contains('hidden')) return;
  const body = document.getElementById('news-detail-body');
  if (body) body.innerHTML = '';
  closeModal(newsModalEl, { unlockScroll: true });
}

async function fetchNews() {
  renderNewsSkeleton(3);
  try {
    const { data, error } = await NewsAPI.getPublic('all');
    if (error) {
      console.warn('[news-events] Falling back to static posts:', error.message);
      newsPosts = [...defaultStaticNewsPosts];
      renderNewsCards(currentNewsFilter);
      return;
    }

    if (Array.isArray(data) && data.length > 0) {
      const dbPosts = data
        .filter((row) => row.status !== 'draft')
        .map((row) => ({
          id: `db-${row.id}`,
          category: row.category || 'su-kien',
          status: row.status || 'published',
          is_featured: Boolean(row.is_featured),
          event_date: row.event_date || null,
          location: row.location || null,
          date: formatNewsDate(row.created_at),
          author: row.author || 'Ban Học Thuật ABC',
          title: row.title || '',
          summary: row.summary || '',
          content: row.content || '',
          image: row.media_url || '',
          fallbackImg: 'https://placehold.co/700x450/F97316/FFFFFF?text=Tin+Tuc+Trung+Tam+ABC'
        }));

      newsPosts = prioritizePosts([...dbPosts, ...defaultStaticNewsPosts]);
    } else {
      newsPosts = [...defaultStaticNewsPosts];
    }
  } catch (err) {
    console.warn('[news-events] Network error, falling back to static posts:', err);
    newsPosts = [...defaultStaticNewsPosts];
  }
  renderNewsCards(currentNewsFilter);
}

export function initNewsEvents() {
  newsModalEl = document.getElementById('news-detail-modal');

  document.addEventListener('click', (event) => {
    const filterBtn = event.target.closest('[data-news-filter]');
    if (filterBtn) {
      filterNews(filterBtn.dataset.newsFilter);
      return;
    }

    const moreBtn = event.target.closest('[data-news-action="toggle-more"]');
    if (moreBtn) {
      toggleMoreNews();
      return;
    }

    const detailBtn = event.target.closest('[data-news-detail]');
    if (detailBtn) {
      openNewsDetail(detailBtn.dataset.newsDetail);
      return;
    }

    const closeBtn = event.target.closest('[data-action="close-news-modal"]');
    if (closeBtn) {
      closeNewsDetailModal();
      return;
    }

    if (newsModalEl && event.target === newsModalEl) {
      closeNewsDetailModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const detailBtn = event.target.closest?.('[data-news-detail]');
    if (detailBtn && detailBtn.getAttribute('role') === 'button') {
      event.preventDefault();
      openNewsDetail(detailBtn.dataset.newsDetail);
    }
  });

  fetchNews();
}
