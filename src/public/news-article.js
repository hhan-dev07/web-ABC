// Sources: origin/huuandev:js/pages/news.page.js; docs/02_REQUIREMENTS.md#FR-004
import '../shared/styles/main.css';
import { NewsAPI } from '../shared/api/news.api.js';
import { defaultStaticNewsPosts } from '../shared/data/fallback-news.data.js';
import { formatNewsDate } from '../shared/utils/date.js';
import { escapeHtml, openModal } from '../shared/utils/dom.js';
import { buildNewsMediaHTML } from '../shared/utils/media-url.js';

const ARTICLE_CATEGORY_META = {
  'su-kien': {
    label: 'Sự kiện & Cuộc thi',
    badgeClass: 'bg-[#FFF7ED] text-[#9A3412] border border-[#FED7AA]'
  },
  'khai-giang': {
    label: 'Lịch khai giảng',
    badgeClass: 'bg-[#FFF7ED] text-[#9A3412] border border-[#FED7AA]'
  },
  'chia-se': {
    label: 'Góc chia sẻ',
    badgeClass: 'bg-[#FFF7ED] text-[#9A3412] border border-[#FED7AA]'
  }
};

const FALLBACK_ARTICLE_IMG = 'https://placehold.co/900x506/F97316/FFFFFF?text=Tin+Tuc+Trung+Tam+ABC';

function renderNewsArticle(post, allPosts) {
  const meta = ARTICLE_CATEGORY_META[post.category] || ARTICLE_CATEGORY_META['su-kien'];
  document.title = `${post.title} — TRUNG TÂM ABC`;

  const badgeEl = document.getElementById('article-category-badge');
  if (badgeEl) {
    badgeEl.textContent = meta.label;
    badgeEl.className = `px-3 py-1 rounded-full font-extrabold ${meta.badgeClass}`;
  }

  const dateEl = document.getElementById('article-date');
  if (dateEl) dateEl.textContent = formatNewsDate(post.created_at);

  const authorEl = document.getElementById('article-author');
  if (authorEl) authorEl.textContent = post.author || 'Ban Học Thuật ABC';

  const titleEl = document.getElementById('article-title');
  if (titleEl) titleEl.textContent = post.title || '';

  const summaryEl = document.getElementById('article-summary');
  if (summaryEl) {
    if ((post.summary || '').trim()) {
      summaryEl.textContent = post.summary;
      summaryEl.classList.remove('hidden');
    } else {
      summaryEl.classList.add('hidden');
    }
  }

  const mediaWrap = document.getElementById('article-media-wrap');
  if (mediaWrap) {
    if ((post.media_url || '').trim()) {
      mediaWrap.innerHTML = buildNewsMediaHTML(post.media_url, post.title, FALLBACK_ARTICLE_IMG, true);
      mediaWrap.classList.remove('hidden');
    } else {
      mediaWrap.classList.add('hidden');
    }
  }

  const bodyEl = document.getElementById('article-body');
  if (bodyEl) {
    const paragraphs = String(post.content || '')
      .split(/\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    bodyEl.innerHTML = paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
  }

  const others = allPosts.filter((item) => String(item.id) !== String(post.id)).slice(0, 3);
  const otherSection = document.getElementById('other-news-section');
  const otherGrid = document.getElementById('other-news-grid');

  if (otherSection && otherGrid) {
    if (others.length === 0) {
      otherSection.classList.add('hidden');
    } else {
      otherSection.classList.remove('hidden');
      otherGrid.innerHTML = others.map((item) => {
        const itemMeta = ARTICLE_CATEGORY_META[item.category] || ARTICLE_CATEGORY_META['su-kien'];
        const linkId = /^\d+$/.test(String(item.id)) ? `db-${item.id}` : String(item.id);
        const href = `news.html?id=${encodeURIComponent(linkId)}`;
        return `
          <a href="${href}"
            class="group flex flex-col cursor-pointer">
            <div class="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-100 shadow-sm group-hover:shadow-md transition-shadow duration-300">
              ${buildNewsMediaHTML(item.media_url, item.title, FALLBACK_ARTICLE_IMG, false)}
            </div>
            <div class="pt-3.5 space-y-2.5">
              <span class="inline-block px-3 py-1 rounded-lg border border-slate-200/90 bg-white text-[11px] font-medium uppercase tracking-wider text-slate-600">
                ${escapeHtml(itemMeta.label)}
              </span>
              <h3 class="font-sans font-medium text-[15px] sm:text-base text-slate-800 group-hover:text-[#DC2626] transition-colors line-clamp-2 leading-relaxed">
                ${escapeHtml(item.title)}
              </h3>
            </div>
          </a>
        `;
      }).join('');
    }
  }

  document.getElementById('news-loading')?.classList.add('hidden');
  document.getElementById('news-not-found')?.classList.add('hidden');
  document.getElementById('news-article-content')?.classList.remove('hidden');
}

async function initNewsArticlePage() {
  const params = new URLSearchParams(window.location.search);
  const rawId = (params.get('id') || '').trim();
  const numericId = rawId.replace(/^db-/i, '');

  document.addEventListener('error', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    const fallback = target.dataset.fallbackSrc;
    if (fallback && target.src !== fallback) {
      target.removeAttribute('data-fallback-src');
      target.src = fallback;
    }
  }, true);

  let allPosts = [];
  try {
    const { data, error } = await NewsAPI.getPublic();
    if (!error && Array.isArray(data)) {
      allPosts = data;
    }
  } catch (err) {
    console.warn('[news-article] Không tải được bài viết từ Supabase:', err);
  }

  const staticFallbackPosts = defaultStaticNewsPosts.map((item) => ({
    ...item,
    media_url: item.image || item.fallbackImg || '',
    created_at: item.created_at || item.date || ''
  }));
  const combinedPosts = [...allPosts, ...staticFallbackPosts];

  const found = rawId
    ? combinedPosts.find((item) => String(item.id) === String(numericId) || String(item.id) === rawId)
    : combinedPosts[0];

  if (!found) {
    document.getElementById('news-loading')?.classList.add('hidden');
    openModal(document.getElementById('news-not-found'));
    return;
  }

  renderNewsArticle(found, combinedPosts);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNewsArticlePage);
} else {
  initNewsArticlePage();
}
