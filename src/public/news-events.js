// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-004
import { NewsAPI } from '../shared/api/news.api.js';
import { ZALO_URL } from '../shared/config/env.js';
import { defaultStaticNewsPosts, newsCategoryMeta } from '../shared/data/fallback-news.data.js';
import { formatEventDateTime, formatNewsDate, getEventBadge } from '../shared/utils/date.js';
import { closeModal, escapeAttr, escapeHtml, openModal } from '../shared/utils/dom.js';
import { buildNewsMediaHTML } from '../shared/utils/media-url.js';
import { animateActivePill, animateCardsEntrance, animateModalOpen } from './animations.js';

const ACTIVE_FILTER_CLASS =
  'news-filter-btn px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium bg-[#1F1610] text-white transition-colors cursor-pointer';
const INACTIVE_FILTER_CLASS =
  'news-filter-btn px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium bg-white text-[#5C5147] border border-[#E7DFD3] hover:text-[#1F1610] transition-colors cursor-pointer';

let newsPosts = [...defaultStaticNewsPosts];
let currentNewsFilter = 'all';
let newsModalEl = null;

function renderNewsSkeleton(count = 3) {
  const grid = document.getElementById('news-grid');
  if (!grid) return;

  grid.innerHTML = Array.from({ length: count })
    .map(() => `
      <div class="snap-start flex-none min-w-0 w-[85vw] max-w-[360px] sm:w-[340px] md:w-auto md:max-w-none bg-white rounded-2xl overflow-hidden border border-[#E7DFD3]" aria-hidden="true">
        <div class="aspect-[16/10] skeleton-shimmer"></div>
        <div class="p-6 space-y-3">
          <div class="h-3 w-32 rounded-full skeleton-shimmer"></div>
          <div class="h-5 w-4/5 rounded-lg skeleton-shimmer"></div>
          <div class="h-3 w-full rounded-full skeleton-shimmer"></div>
          <div class="h-3 w-2/3 rounded-full skeleton-shimmer"></div>
        </div>
      </div>
    `)
    .join('');
}

function prioritizePosts(list) {
  return [...list].sort((a, b) => {
    const featDiff = Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured));
    if (featDiff !== 0) return featDiff;
    return 0;
  });
}

function renderBadgesHTML(post, categoryMeta) {
  const eventBadge = getEventBadge(post);
  const featuredHtml = post.is_featured
    ? `<span class="px-2.5 py-1 rounded-full text-[10.5px] font-semibold bg-[#1F1610] text-[#FDBA74] inline-flex items-center gap-1"><i class="fa-solid fa-star text-[9px]"></i>Nổi bật</span>`
    : '';
  const eventBadgeHtml = eventBadge
    ? `<span class="px-2.5 py-1 rounded-full text-[10.5px] font-semibold bg-white/95 text-[#1F1610]">${escapeHtml(eventBadge.label)}</span>`
    : '';

  return `
    <div class="absolute top-3 left-3 right-3 flex flex-wrap items-center gap-1.5 pointer-events-none">
      <span class="px-3 py-1 rounded-full text-[10.5px] font-semibold bg-white/95 text-[#C2410C] shadow-sm">${escapeHtml(categoryMeta.label)}</span>
      ${featuredHtml}
      ${eventBadgeHtml}
    </div>
  `;
}

function renderEventMetaHTML(post) {
  const formattedEventDate = formatEventDateTime(post.event_date);
  const locationText = String(post.location || '').trim();
  if (!formattedEventDate && !locationText) return '';

  return `
    <div class="mt-3.5 p-3 rounded-xl bg-[#FAF8F4] border border-[#E7DFD3] space-y-1 text-xs text-[#1F1610]">
      ${formattedEventDate ? `<p class="flex items-center gap-2 font-medium"><i class="fa-regular fa-clock text-[#C2410C] shrink-0"></i><span>${escapeHtml(formattedEventDate)}</span></p>` : ''}
      ${locationText ? `<p class="flex items-start gap-2 text-[#5C5147]"><i class="fa-solid fa-location-dot text-[#C2410C] mt-0.5 shrink-0"></i><span>${escapeHtml(locationText)}</span></p>` : ''}
    </div>
  `;
}

export function renderNewsCards(filterKey = 'all') {
  const grid = document.getElementById('news-grid');
  if (!grid) return;

  const visible = newsPosts.filter((item) => item.status !== 'draft');
  const filtered = filterKey === 'all'
    ? visible
    : visible.filter((item) => item.category === filterKey);

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="w-full shrink-0 col-span-full text-center py-12 bg-[#FFFBEB] rounded-3xl border border-amber-200 px-6">
        <p class="text-slate-600 font-medium">Hiện chưa có bài viết nào trong danh mục này.</p>
      </div>
    `;
    grid.scrollLeft = 0;
    return;
  }

  grid.innerHTML = filtered
    .map((post) => {
      const meta = newsCategoryMeta[post.category] || newsCategoryMeta['su-kien'];
      const mediaHtml = buildNewsMediaHTML(post.image, post.fallbackImg, post.title, false);

      return `
        <article class="flex-none min-w-0 snap-start w-[85vw] max-w-[360px] sm:w-[340px] md:w-auto md:max-w-none bg-white rounded-2xl overflow-hidden border border-[#E7DFD3] flex flex-col justify-between group hover:shadow-soft transition-shadow">
          <div>
            <div class="relative aspect-[16/10] overflow-hidden bg-[#F3EDE2]">
              ${mediaHtml}
              ${renderBadgesHTML(post, meta)}
            </div>
            <div class="p-6 pb-3">
              <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-[#8C7F72] font-medium mb-2.5">
                <span>${escapeHtml(post.date)}</span>
                <span>·</span>
                <span>${escapeHtml(post.author)}</span>
              </div>
              <h3 class="font-serif font-semibold text-[19px] text-[#1F1610] group-hover:text-[#C2410C] transition-colors line-clamp-2 leading-snug">
                ${escapeHtml(post.title)}
              </h3>
              <p class="text-sm text-[#5C5147] mt-2.5 line-clamp-3 leading-relaxed">
                ${escapeHtml(post.summary)}
              </p>
              ${renderEventMetaHTML(post)}
            </div>
          </div>

          <div class="px-6 pb-6 pt-3.5 mt-2 border-t border-[#E7DFD3] flex items-center justify-between">
            <button type="button" data-news-detail="${escapeAttr(post.id)}" class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F1610] hover:text-[#C2410C] transition-colors cursor-pointer">
              <span>Đọc tiếp</span>
              <i class="fa-solid fa-arrow-right text-[10px]"></i>
            </button>
            <a href="#dang-ky-form" class="text-xs font-medium text-[#8C7F72] hover:text-[#C2410C] transition-colors">
              Đăng ký tham gia
            </a>
          </div>
        </article>
      `;
    })
    .join('');

  animateCardsEntrance(grid);
}

export function filterNews(filterKey) {
  currentNewsFilter = filterKey || 'all';
  document.querySelectorAll('.news-filter-btn').forEach((btn) => {
    btn.className = INACTIVE_FILTER_CLASS;
  });
  const activeBtn = document.getElementById(`news-filter-${currentNewsFilter}`);
  if (activeBtn) {
    activeBtn.className = ACTIVE_FILTER_CLASS;
    animateActivePill(activeBtn);
  }
  renderNewsCards(currentNewsFilter);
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
    <div class="aspect-[16/9] w-full overflow-hidden bg-[#F3EDE2]">
      ${buildNewsMediaHTML(post.image, post.fallbackImg, post.title, true)}
    </div>
    <div class="p-6 sm:p-8 space-y-4">
      <div class="flex flex-wrap items-center gap-2">
        <span class="px-3 py-1 rounded-full text-xs font-semibold bg-[#FAF8F4] border border-[#E7DFD3] text-[#C2410C]">${escapeHtml(meta.label)}</span>
        ${post.is_featured ? '<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#1F1610] text-[#FDBA74]"><i class="fa-solid fa-star text-[10px] mr-1"></i>Nổi bật</span>' : ''}
        ${eventBadge ? `<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FAF8F4] border border-[#E7DFD3] text-[#1F1610]">${escapeHtml(eventBadge.label)}</span>` : ''}
        <span class="text-xs text-[#8C7F72] font-medium">${escapeHtml(post.date)}</span>
        <span class="text-xs text-[#8C7F72] font-medium">· ${escapeHtml(post.author)}</span>
      </div>
      <h3 class="font-serif font-semibold text-xl sm:text-2xl text-[#1F1610] leading-snug">${escapeHtml(post.title)}</h3>
      ${(formattedEventDate || locationText) ? `
        <div class="p-4 rounded-xl bg-[#FAF8F4] border border-[#E7DFD3] space-y-1.5 text-sm text-[#1F1610]">
          ${formattedEventDate ? `<p class="flex items-center gap-2 font-medium"><i class="fa-regular fa-clock text-[#C2410C]"></i><span>Thời gian: ${escapeHtml(formattedEventDate)}</span></p>` : ''}
          ${locationText ? `<p class="flex items-start gap-2 text-[#5C5147]"><i class="fa-solid fa-location-dot text-[#C2410C] mt-0.5"></i><span>Địa điểm: ${escapeHtml(locationText)}</span></p>` : ''}
        </div>
      ` : ''}
      <div class="space-y-3 pt-2 border-t border-[#E7DFD3]">
        ${paragraphs}
      </div>
      <div class="pt-4 mt-4 border-t border-[#E7DFD3] flex flex-wrap items-center justify-between gap-3">
        <a href="${escapeAttr(ZALO_URL)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 bg-[#0068FF] hover:bg-[#0054CC] text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-full transition-colors">
          <span class="w-4 h-4 rounded-full bg-white text-[#0068FF] text-[9px] font-bold flex items-center justify-center">Z</span>
          <span>Hỏi thêm qua Zalo</span>
        </a>
        <a href="#dang-ky-form" data-action="close-news-modal" class="inline-flex items-center gap-2 bg-[#C2410C] hover:bg-[#EA580C] text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-full transition-colors">
          <span>Đăng ký học ngay</span>
          <i class="fa-solid fa-arrow-right text-xs"></i>
        </a>
      </div>
    </div>
  `;

  openModal(newsModalEl);
  document.body.classList.add('overflow-hidden');
  animateModalOpen(newsModalEl);
}

export function closeNewsDetailModal() {
  if (!newsModalEl || newsModalEl.classList.contains('hidden')) return;
  const body = document.getElementById('news-detail-body');
  if (body) body.innerHTML = '';
  closeModal(newsModalEl);
  document.body.classList.remove('overflow-hidden');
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

  fetchNews();
}
