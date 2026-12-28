// Dedicated article page controller for news.html?id=...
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

function formatArticleDate(isoString) {
  if (!isoString) return 'Mới cập nhật';
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return 'Mới cập nhật';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function buildArticleMediaHTML(mediaUrl, title, isHero = true) {
  const url = (mediaUrl || '').trim();
  const safeTitle = escapeHtml(title || 'Tin tức Trung Tâm ABC');
  const fallbackImg = 'https://placehold.co/900x506/F97316/FFFFFF?text=Tin+Tuc+Trung+Tam+ABC';
  const safeUrl = escapeAttrUrl(url);

  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch) {
    return `<iframe src="https://www.youtube.com/embed/${ytMatch[1]}" title="${safeTitle}" class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
  }

  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch) {
    return `<iframe src="https://drive.google.com/file/d/${driveMatch[1]}/preview" title="${safeTitle}" class="w-full h-full border-0" allow="autoplay" loading="lazy"></iframe>`;
  }

  if (safeUrl && (/\/video\/upload\//i.test(url) || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url))) {
    if (isHero) {
      return `<video src="${safeUrl}" controls playsinline preload="metadata" class="w-full h-full object-contain bg-black"></video>`;
    }
    return `<video src="${safeUrl}" muted playsinline preload="metadata" class="w-full h-full object-cover bg-black pointer-events-none"></video>`;
  }

  const imgSrc = safeUrl || fallbackImg;
  const hoverClass = isHero ? '' : 'group-hover:scale-105 transition-transform duration-500';
  return `<img src="${imgSrc}" onerror="this.onerror=null;this.src='${fallbackImg}';" alt="${safeTitle}" class="w-full h-full object-cover ${hoverClass}" />`;
}

function renderNewsArticle(post, allPosts) {
  const meta = ARTICLE_CATEGORY_META[post.category] || ARTICLE_CATEGORY_META['su-kien'];
  document.title = `${post.title} — TRUNG TÂM ABC`;

  const badgeEl = document.getElementById('article-category-badge');
  if (badgeEl) {
    badgeEl.textContent = meta.label;
    badgeEl.className = `px-3 py-1 rounded-full font-extrabold ${meta.badgeClass}`;
  }

  document.getElementById('article-date').textContent = formatArticleDate(post.created_at);
  document.getElementById('article-author').textContent = post.author || 'Ban Học Thuật ABC';
  document.getElementById('article-title').textContent = post.title || '';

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
      mediaWrap.innerHTML = buildArticleMediaHTML(post.media_url, post.title, true);
      mediaWrap.classList.remove('hidden');
    } else {
      mediaWrap.classList.add('hidden');
    }
  }

  const bodyEl = document.getElementById('article-body');
  if (bodyEl) {
    const paragraphs = String(post.content || '')
      .split(/\r?\n/)
      .map(p => p.trim())
      .filter(Boolean);
    bodyEl.innerHTML = paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('');
  }

  // Các bài viết khác (chỉ hiện ảnh/video + tiêu đề)
  const others = allPosts.filter(item => String(item.id) !== String(post.id)).slice(0, 3);
  const otherSection = document.getElementById('other-news-section');
  const otherGrid = document.getElementById('other-news-grid');

  if (otherSection && otherGrid) {
    if (others.length === 0) {
      otherSection.classList.add('hidden');
    } else {
      otherSection.classList.remove('hidden');
      otherGrid.innerHTML = others.map(item => {
        const itemMeta = ARTICLE_CATEGORY_META[item.category] || ARTICLE_CATEGORY_META['su-kien'];
        const href = `news.html?id=db-${encodeURIComponent(item.id)}`;
        return `
          <a href="${href}"
            class="group flex flex-col cursor-pointer">
            <div class="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-100 shadow-sm group-hover:shadow-md transition-shadow duration-300">
              ${buildArticleMediaHTML(item.media_url, item.title, false)}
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

  document.getElementById('news-loading').classList.add('hidden');
  document.getElementById('news-not-found').classList.add('hidden');
  document.getElementById('news-article-content').classList.remove('hidden');
}

async function initNewsArticlePage() {
  const params = new URLSearchParams(window.location.search);
  const rawId = (params.get('id') || '').trim();
  const numericId = rawId.replace(/^db-/i, '');

  let allPosts = [];
  if (typeof NewsAPI !== 'undefined') {
    try {
      const { data, error } = await NewsAPI.getAll();
      if (!error && Array.isArray(data)) {
        allPosts = data;
      }
    } catch (err) {
      console.warn('Không tải được bài viết từ Supabase:', err);
    }
  }

  const found = numericId
    ? allPosts.find(item => String(item.id) === String(numericId))
    : allPosts[0];

  if (!found) {
    document.getElementById('news-loading').classList.add('hidden');
    const notFound = document.getElementById('news-not-found');
    notFound.classList.remove('hidden');
    notFound.classList.add('flex');
    return;
  }

  renderNewsArticle(found, allPosts);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNewsArticlePage);
} else {
  initNewsArticlePage();
}
