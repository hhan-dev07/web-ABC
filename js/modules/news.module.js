// News & Events rendering, Supabase sync and detail modal
let newsPosts = [];
let newsLoaded = false;
let currentNewsFilter = 'all';

function formatNewsDate(isoString) {
    if (!isoString) return 'Mới cập nhật';
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return 'Mới cập nhật';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
}

function buildNewsMediaHTML(mediaUrl, fallbackImg, title, isModal = false) {
    const url = (mediaUrl || '').trim();
    const safeTitle = escapeHtml(title || 'Tin tức Trung Tâm ABC');
    const safeFallback = escapeAttrUrl(fallbackImg);
    const safeUrl = escapeAttrUrl(url);

    // 1. Hỗ trợ link YouTube
    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (ytMatch) {
        return `<iframe src="https://www.youtube.com/embed/${ytMatch[1]}" title="${safeTitle}" class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    }

    // 2. Hỗ trợ link Google Drive
    const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (driveMatch) {
        return `<iframe src="https://drive.google.com/file/d/${driveMatch[1]}/preview" title="${safeTitle}" class="w-full h-full border-0" allow="autoplay" loading="lazy"></iframe>`;
    }

    // 3. Hỗ trợ video từ Cloudinary hoặc file MP4/WebM/MOV
    if (safeUrl && (/\/video\/upload\//i.test(url) || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url))) {
        if (isModal) {
            return `<video src="${safeUrl}" controls autoplay playsinline preload="metadata" class="w-full h-full object-cover bg-black"></video>`;
        }
        return `
            <video src="${safeUrl}" muted playsinline preload="metadata" class="w-full h-full object-cover bg-black pointer-events-none"></video>
            <span class="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span class="w-12 h-12 rounded-full bg-black/55 backdrop-blur-sm text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <i class="fa-solid fa-play text-sm ml-0.5"></i>
                </span>
            </span>
        `;
    }

    // 4. Mặc định hiển thị hình ảnh (WebP từ Supabase hoặc ảnh nội bộ)
    const imgSrc = safeUrl || safeFallback;
    const hoverClass = isModal ? '' : 'group-hover:scale-105 transition-transform duration-500';
    return `<img src="${imgSrc}" onerror="this.onerror=null;this.src='${safeFallback}';" alt="${safeTitle}" class="w-full h-full object-cover ${hoverClass}" />`;
}


async function fetchNewsFromSupabase() {
    if (typeof NewsAPI === 'undefined') return;
    try {
        const { data, error } = await NewsAPI.getAll();

        if (error) {
            console.error('Lỗi tải tin tức từ Supabase:', error.message);
            newsLoaded = true;
            renderNewsCards(currentNewsFilter);
            return;
        }

        const rows = Array.isArray(data) ? data : [];
        newsPosts = rows.map(row => ({
            id: 'db-' + row.id,
            category: row.category || 'su-kien',
            date: formatNewsDate(row.created_at),
            author: row.author || 'Ban Học Thuật ABC',
            title: row.title,
            summary: row.summary,
            content: row.content,
            image: row.media_url || '',
            fallbackImg: 'https://placehold.co/700x450/F97316/FFFFFF?text=Tin+Tuc+Trung+Tam+ABC'
        }));

        newsLoaded = true;
        renderNewsCards(currentNewsFilter);
    } catch (err) {
        console.error('Không thể kết nối Supabase:', err);
        newsLoaded = true;
        renderNewsCards(currentNewsFilter);
    }
}
function renderNewsCards(filterKey = 'all') {
    const grid = document.getElementById('news-grid');
    if (!grid) return;

    if (!newsLoaded) {
        grid.innerHTML = `
          <div class="w-full md:col-span-2 lg:col-span-3 shrink-0 text-center py-12 text-slate-400 text-sm">
            <i class="fa-solid fa-spinner fa-spin mr-2 text-[#F97316]"></i>Đang tải tin tức &amp; sự kiện...
          </div>
        `;
        return;
    }

    const filtered = filterKey === 'all'
        ? newsPosts
        : newsPosts.filter(item => item.category === filterKey);

    if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="w-full md:col-span-2 lg:col-span-3 shrink-0 text-center py-12 bg-[#FFFBEB] rounded-3xl border border-amber-200">
            <p class="text-slate-600 font-medium">Hiện chưa có bài viết nào trong danh mục này.</p>
          </div>
        `;
        grid.scrollLeft = 0;
        return;
    }

    grid.innerHTML = filtered.map(post => {
        const meta = newsCategoryMeta[post.category] || newsCategoryMeta['su-kien'];
        const mediaHtml = buildNewsMediaHTML(post.image, post.fallbackImg, post.title, false);
        const articleHref = `news.html?id=${encodeURIComponent(post.id)}`;

        return `
          <a href="${articleHref}"
            class="flex-none min-w-0 snap-start w-[82vw] max-w-[340px] sm:w-[320px] lg:w-auto flex flex-col group cursor-pointer">
            <div class="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-100 shadow-sm group-hover:shadow-md transition-shadow duration-300">
              ${mediaHtml}
            </div>
            <div class="pt-3.5 space-y-2.5">
              <span class="inline-block px-3 py-1 rounded-lg border border-slate-200/90 bg-white text-[11px] font-medium uppercase tracking-wider text-slate-600">
                ${escapeHtml(meta.label)}
              </span>
              <h3 class="font-sans font-medium text-[15px] sm:text-base text-slate-800 group-hover:text-[#DC2626] transition-colors line-clamp-2 leading-relaxed">
                ${escapeHtml(post.title)}
              </h3>
            </div>
          </a>
        `;
    }).join('');
}

function filterNews(filterKey) {
    currentNewsFilter = filterKey;
    document.querySelectorAll('.news-filter-btn').forEach(btn => {
        btn.className = 'news-filter-btn shrink-0 whitespace-nowrap px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-bold text-slate-500 hover:text-[#451A03] border border-transparent transition-all cursor-pointer';
    });
    const activeBtn = document.getElementById(`news-filter-${filterKey}`);
    if (activeBtn) {
        activeBtn.className = 'news-filter-btn shrink-0 whitespace-nowrap px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-extrabold bg-white text-[#DC2626] shadow-sm border border-slate-200/80 transition-all cursor-pointer';
    }
    renderNewsCards(filterKey);
}

function openNewsDetail(postId) {
    if (!postId) return;
    window.location.href = `news.html?id=${encodeURIComponent(postId)}`;
}

function closeNewsDetailModal() {
    const modal = document.getElementById('news-detail-modal');
    const body = document.getElementById('news-detail-body');
    if (body) body.innerHTML = '';
    if (modal) {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
    }
}

