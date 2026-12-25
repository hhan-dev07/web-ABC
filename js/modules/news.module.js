// News & Events rendering, Supabase sync and detail modal
let newsPosts = [...defaultStaticNewsPosts];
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
        return `<video src="${safeUrl}" controls ${isModal ? 'autoplay' : ''} playsinline preload="metadata" class="w-full h-full object-cover bg-black"></video>`;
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
            return;
        }

        if (Array.isArray(data) && data.length > 0) {
            const dbPosts = data.map(row => ({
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

            // Đưa bài viết mới đăng trên Supabase lên đầu danh sách
            newsPosts = [...dbPosts, ...defaultStaticNewsPosts];
            renderNewsCards(currentNewsFilter);
        }
    } catch (err) {
        console.error('Không thể kết nối Supabase:', err);
    }
}
function renderNewsCards(filterKey = 'all') {
    const grid = document.getElementById('news-grid');
    if (!grid) return;

    const filtered = filterKey === 'all'
        ? newsPosts
        : newsPosts.filter(item => item.category === filterKey);

    if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="w-full shrink-0 text-center py-12 bg-[#FFFBEB] rounded-3xl border border-amber-200">
            <p class="text-slate-600 font-medium">Hiện chưa có bài viết nào trong danh mục này.</p>
          </div>
        `;
        grid.scrollLeft = 0;
        return;
    }

    grid.innerHTML = filtered.map(post => {
        const meta = newsCategoryMeta[post.category] || newsCategoryMeta['su-kien'];
        const mediaHtml = buildNewsMediaHTML(post.image, post.fallbackImg, post.title, false);
        const safePostId = escapeHtml(post.id);

        return `
<article class="flex-none min-w-0 snap-start w-[85vw] max-w-[360px] sm:w-[340px] lg:w-[360px] bg-white rounded-3xl overflow-hidden border border-amber-200/80 shadow-sm flex flex-col justify-between group">
            <div>
              <div class="relative aspect-[16/10] overflow-hidden bg-amber-50">
                ${mediaHtml}
                <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold shadow-sm pointer-events-none ${meta.badgeClass}">
                  ${escapeHtml(meta.label)}
                </span>
              </div>
              <div class="p-6 pb-3">
                <div class="flex items-center gap-3 text-xs text-slate-500 font-medium mb-2.5">
                  <span><i class="fa-regular fa-calendar text-[#F97316] mr-1"></i> ${escapeHtml(post.date)}</span>
                  <span>•</span>
                  <span><i class="fa-regular fa-user text-[#78350F] mr-1"></i> ${escapeHtml(post.author)}</span>
                </div>
                <h3 class="font-display font-extrabold text-lg text-[#451A03] group-hover:text-[#EA580C] transition-colors line-clamp-2 leading-snug">
                  ${escapeHtml(post.title)}
                </h3>
                <p class="text-sm text-slate-600 mt-2.5 line-clamp-3 leading-relaxed">
                  ${escapeHtml(post.summary)}
                </p>
              </div>
            </div>

            <div class="px-6 pb-6 pt-3 mt-2 border-t border-slate-100 flex items-center justify-between">
              <button type="button" data-news-id="${safePostId}" class="inline-flex items-center gap-1.5 text-sm font-bold text-[#EA580C] hover:text-[#78350F] transition-colors cursor-pointer">
                <span>Xem chi tiết</span>
                <i class="fa-solid fa-arrow-right text-xs"></i>
              </button>
              <a href="#dang-ky-form" class="text-xs font-semibold text-slate-500 hover:text-[#F97316] transition-colors">
                Đăng ký tham gia
              </a>
            </div>
          </article>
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
    const post = newsPosts.find(item => item.id === postId);
    if (!post) return;

    const meta = newsCategoryMeta[post.category] || newsCategoryMeta['su-kien'];
    const modal = document.getElementById('news-detail-modal');
    const body = document.getElementById('news-detail-body');
    if (!modal || !body) return;

    const paragraphs = (post.content || '').split('\n').filter(p => p.trim() !== '').map(p =>
        `<p class="text-sm sm:text-base text-slate-700 leading-relaxed">${escapeHtml(p)}</p>`
    ).join('');

    body.innerHTML = `
        <div class="aspect-[16/9] w-full overflow-hidden bg-amber-50">
          ${buildNewsMediaHTML(post.image, post.fallbackImg, post.title, true)}
        </div>
        <div class="p-6 sm:p-8 space-y-4">
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="px-3 py-1 rounded-full text-xs font-extrabold ${meta.badgeClass}">${escapeHtml(meta.label)}</span>
            <span class="text-xs text-slate-500 font-medium"><i class="fa-regular fa-calendar text-[#F97316] mr-1"></i> ${escapeHtml(post.date)}</span>
            <span class="text-xs text-slate-500 font-medium">• ${escapeHtml(post.author)}</span>
          </div>
          <h3 class="font-display font-extrabold text-xl sm:text-2xl text-[#451A03] leading-snug">${escapeHtml(post.title)}</h3>
          <div class="space-y-3 pt-2 border-t border-slate-100">
            ${paragraphs}
          </div>
          <div class="pt-4 mt-4 border-t border-amber-100 flex flex-wrap items-center justify-between gap-3">
            <a href="https://zalo.me/0903932858" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 bg-[#0068FF] hover:bg-[#0054CC] text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition">
              <span class="w-4 h-4 rounded-full bg-white text-[#0068FF] text-[9px] font-extrabold flex items-center justify-center">Z</span>
              <span>Hỏi thêm qua Zalo Trung Tâm</span>
            </a>
            <a href="#dang-ky-form" onclick="closeNewsDetailModal()" class="inline-flex items-center gap-2 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow transition">
              <span>Đăng ký học ngay</span>
              <i class="fa-solid fa-arrow-right text-xs"></i>
            </a>
          </div>
        </div>
      `;

    modal.classList.remove("hidden");
    modal.classList.add("flex");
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

