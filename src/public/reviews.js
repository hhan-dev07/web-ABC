// Sources: backend/schema.sql (public.parent_reviews); src/shared/api/reviews.api.js
import { ReviewsAPI } from '../shared/api/reviews.api.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { buildNewsMediaHTML, isSafeUrl } from '../shared/utils/media-url.js';

function getInitials(name) {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'PH';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function isFacebookUrl(url) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === 'facebook.com' || host.endsWith('.facebook.com') || host === 'fb.watch';
  } catch {
    return false;
  }
}

function isFacebookVideoUrl(url) {
  return /fb\.watch|facebook\.com\/(?:.*\/videos\/|watch\/?|reel\/)/i.test(url);
}

function parseTikTokVideoId(url) {
  const match = String(url || '').match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i);
  return match ? match[1] : null;
}

function isFacebookEmbeddableUrl(url) {
  if (!isFacebookUrl(url)) return false;
  // Facebook chặn nhúng iframe với bài trong Nhóm (/groups/) và link rút gọn (/share/)
  if (/facebook\.com\/(?:groups\/|share\/)/i.test(url)) return false;
  return /fb\.watch|facebook\.com\/(?:[^/]+\/(?:posts|videos|photos)\/|permalink\.php|watch\/?|reel\/)/i.test(url);
}

function buildReviewEmbedHTML(url, parentName, externalLink = '') {
  const trimmed = String(url || '').trim();
  if (!trimmed || !isSafeUrl(trimmed)) return '';

  // 1. Nhúng trực tiếp bài viết / video Facebook (chỉ cho Fanpage công khai)
  if (isFacebookUrl(trimmed)) {
    if (!isFacebookEmbeddableUrl(trimmed)) {
      return `
        <a href="${escapeAttr(trimmed)}" target="_blank" rel="noopener noreferrer"
          class="mb-4 flex items-center gap-3 p-4 rounded-2xl bg-[#F0F5FF] hover:bg-[#E5EEFF] border border-[#1877F2]/25 transition-colors group">
          <span class="w-11 h-11 rounded-xl bg-[#1877F2] text-white flex items-center justify-center shrink-0 shadow-xs">
            <i class="fa-brands fa-facebook-f text-lg"></i>
          </span>
          <div class="min-w-0 flex-1">
            <p class="font-display font-bold text-xs sm:text-sm text-[#1E3A8A] group-hover:text-[#1877F2] transition-colors">
              Xem bài viết cảm nhận trên Facebook
            </p>
            <p class="text-[11px] text-slate-500 mt-0.5 truncate">Bài viết Nhóm Facebook • Bấm để mở trực tiếp</p>
          </div>
          <i class="fa-solid fa-arrow-up-right-from-square text-xs text-[#1877F2] shrink-0"></i>
        </a>
      `;
    }

    const isFbVideo = isFacebookVideoUrl(trimmed);
    const pluginPath = isFbVideo ? 'video.php' : 'post.php';
    const embedSrc = `https://www.facebook.com/plugins/${pluginPath}?href=${encodeURIComponent(trimmed)}&show_text=true&width=500`;
    const heightClass = isFbVideo ? 'h-[380px] sm:h-[420px]' : 'h-[430px] sm:h-[470px]';
    return `
      <div class="relative w-full ${heightClass} rounded-2xl overflow-hidden bg-white border border-slate-200/80 mb-4 shadow-xs">
        <iframe
          src="${escapeAttr(embedSrc)}"
          title="${escapeAttr(`Bài viết Facebook của ${parentName}`)}"
          class="w-full h-full border-0"
          scrolling="yes"
          frameborder="0"
          allowfullscreen="true"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          loading="lazy"
        ></iframe>
      </div>
    `;
  }

  // 2. Nhúng trực tiếp video TikTok
  const tiktokId = parseTikTokVideoId(trimmed);
  if (tiktokId) {
    return `
      <div class="relative w-full h-[460px] rounded-2xl overflow-hidden bg-black border border-slate-200/80 mb-4 shadow-xs">
        <iframe
          src="https://www.tiktok.com/embed/v2/${escapeAttr(tiktokId)}"
          title="${escapeAttr(`Video TikTok của ${parentName}`)}"
          class="w-full h-full border-0"
          allow="encrypted-media;"
          allowfullscreen
          loading="lazy"
        ></iframe>
      </div>
    `;
  }

  // 3. YouTube, Shorts, Google Drive, Cloudinary MP4
  if (/youtube\.com|youtu\.be|drive\.google\.com|\/video\/upload\/|\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(trimmed)) {
    return `
      <div class="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 mb-4 shadow-xs">
        ${buildNewsMediaHTML(trimmed, '', `Cảm nhận của ${parentName}`, false)}
      </div>
    `;
  }

  // 4. Ảnh chụp bài đăng Facebook / Ảnh cảm nhận: hiển thị trọn khung không cắt chữ, bấm phóng to xem rõ
  return `
    <button type="button"
      data-lightbox-src="${escapeAttr(trimmed)}"
      data-lightbox-title="${escapeAttr(`Cảm nhận của ${parentName}`)}"
      data-lightbox-desc="${escapeAttr(externalLink ? 'Bấm nút Facebook bên dưới để mở bài viết gốc' : '')}"
      class="relative w-full rounded-2xl overflow-hidden bg-white border border-slate-200/80 mb-4 shadow-xs cursor-zoom-in group block text-left">
      <img src="${escapeAttr(trimmed)}" alt="${escapeAttr(`Ảnh cảm nhận của ${parentName}`)}" loading="lazy"
        class="w-full max-h-[380px] object-contain bg-white group-hover:scale-[1.02] transition-transform duration-300 mx-auto" />
    </button>
  `;
}

function renderParentReviews(items) {
  const grid = document.getElementById('parent-reviews-grid');
  if (!grid) return;

  if (!Array.isArray(items) || items.length === 0) {
    grid.innerHTML = `
      <div class="w-full md:col-span-2 lg:col-span-3 shrink-0 rounded-3xl bg-[#FFFDF7] border border-[#F3E8D2] p-8 sm:p-10 text-center">
        <div class="w-12 h-12 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] text-[#EA580C] flex items-center justify-center mx-auto mb-3">
          <i class="fa-solid fa-clapperboard text-lg"></i>
        </div>
        <p class="font-display font-bold text-base text-[#451A03]">Cảm nhận &amp; Video chia sẻ từ Quý Phụ huynh</p>
        <p class="text-xs sm:text-sm text-[#57534E] mt-1.5 max-w-lg mx-auto leading-relaxed">
          Các video và lời chia sẻ thực tế từ phụ huynh Trung Tâm ABC sẽ được cập nhật trực tiếp tại đây từ trang Quản trị.
        </p>
      </div>
    `;
    return;
  }

  grid.innerHTML = items
    .map((item) => {
      const parentName = String(item.parent_name || 'Phụ huynh Trung Tâm ABC').trim();
      const studentInfo = String(item.student_info || '').trim();
      const programTag = String(item.program_tag || '').trim();
      const quote = String(item.quote || '').trim();
      const mediaUrl = String(item.media_url || '').trim();
      const externalLink = String(item.external_link || '').trim();
      const embedTargetUrl = mediaUrl && isSafeUrl(mediaUrl)
        ? mediaUrl
        : externalLink && isSafeUrl(externalLink)
          ? externalLink
          : '';
      const mediaHtml = embedTargetUrl ? buildReviewEmbedHTML(embedTargetUrl, parentName, externalLink) : '';
      const hasLink = Boolean(externalLink && isSafeUrl(externalLink));
      const isFbExternal = hasLink && isFacebookUrl(externalLink);
      const initials = getInitials(parentName);

      return `
        <article class="flex-none min-w-0 snap-start w-[88vw] max-w-[380px] sm:w-[360px] md:w-auto rounded-3xl bg-[#FFFDF7] border border-[#F3E8D2] p-5 sm:p-6 flex flex-col justify-between shadow-card hover:shadow-soft transition-all duration-300">
          <div>
            ${mediaHtml}

            <div class="flex items-center justify-between gap-2 mb-3">
              <div class="flex items-center gap-0.5 text-[#F59E0B] text-xs" aria-label="Đánh giá 5 sao">
                <i class="fa-solid fa-star"></i>
                <i class="fa-solid fa-star"></i>
                <i class="fa-solid fa-star"></i>
                <i class="fa-solid fa-star"></i>
                <i class="fa-solid fa-star"></i>
              </div>
              ${
                programTag
                  ? `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-[#9A3412] text-[11px] font-bold truncate max-w-[60%]">
                      ${escapeHtml(programTag)}
                    </span>`
                  : ''
              }
            </div>

            ${
              quote
                ? `<p class="text-[13.5px] sm:text-sm text-[#475569] leading-relaxed italic whitespace-pre-line mb-4">“${escapeHtml(quote)}”</p>`
                : ''
            }
          </div>

          <div class="pt-3.5 border-t border-[#F3E8D2]/90 flex items-center justify-between gap-3">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-9 h-9 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[#78350F] font-display font-extrabold text-xs flex items-center justify-center shrink-0">
                ${escapeHtml(initials)}
              </span>
              <div class="min-w-0">
                <p class="font-display font-bold text-sm text-[#451A03] truncate">${escapeHtml(parentName)}</p>
                ${
                  studentInfo
                    ? `<p class="text-[11px] text-[#57534E] truncate mt-0.5">${escapeHtml(studentInfo)}</p>`
                    : ''
                }
              </div>
            </div>

            ${
              hasLink
                ? `<a href="${escapeAttr(externalLink)}" target="_blank" rel="noopener noreferrer"
                    class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#FFF7ED] border border-slate-200 hover:border-[#FED7AA] text-[#57534E] hover:text-[#DC2626] text-[11px] font-semibold transition-colors">
                    <i class="${isFbExternal ? 'fa-brands fa-facebook text-[#1877F2]' : 'fa-solid fa-arrow-up-right-from-square'} text-[11px]"></i>
                    <span>${isFbExternal ? 'Facebook' : 'Link gốc'}</span>
                  </a>`
                : ''
            }
          </div>
        </article>
      `;
    })
    .join('');
}

async function fetchParentReviews() {
  const grid = document.getElementById('parent-reviews-grid');
  if (!grid) return;

  try {
    const { data, error } = await ReviewsAPI.getAll(true);
    if (error) {
      console.warn('[reviews] Unable to load parent_reviews:', error.message);
      renderParentReviews([]);
      return;
    }
    renderParentReviews(data);
  } catch (err) {
    console.warn('[reviews] Network error loading parent_reviews:', err);
    renderParentReviews([]);
  }
}

export function initParentReviews() {
  fetchParentReviews();
}
