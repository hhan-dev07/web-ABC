// Sources: docs/02_REQUIREMENTS.md#FR-009; docs/architecture/admin-modules.md#1-danh-sách-module-dự-kiến-srcadmin; docs/database/schema.md#1-bảng-news_posts
import { MediaAPI } from '../shared/api/media.api.js';
import { NewsAPI } from '../shared/api/news.api.js';
import { formatEventDateTime, formatNewsDate, getEventBadge } from '../shared/utils/date.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { isSafeUrl, isVideoUrl } from '../shared/utils/media-url.js';

const CATEGORY_LABELS = {
  'su-kien': { text: 'Sự kiện', badge: 'bg-amber-100 text-amber-800' },
  'khai-giang': { text: 'Khai giảng', badge: 'bg-orange-100 text-orange-800' },
  'chia-se': { text: 'Chia sẻ', badge: 'bg-blue-100 text-blue-800' }
};

const STATUS_LABELS = {
  draft: { text: 'Nháp', badge: 'bg-slate-200 text-slate-700' },
  published: { text: 'Đã xuất bản', badge: 'bg-emerald-100 text-emerald-800' },
  ended: { text: 'Đã kết thúc', badge: 'bg-amber-200 text-amber-900' }
};

let cachedPosts = [];
let onDataChangedCallback = null;
let listenersBound = false;

function isMissingColumnError(error) {
  if (!error) return false;
  return error.code === '42703' || /column .* does not exist/i.test(error.message || '');
}

/**
 * Convert an ISO timestamp string to local `YYYY-MM-DDTHH:mm` for `<input type="datetime-local">`.
 */
function toDateTimeLocalValue(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Convert `<input type="datetime-local">` value to UTC ISO string (or `null` when empty/invalid).
 */
function fromDateTimeLocalValue(localValue) {
  const trimmed = String(localValue || '').trim();
  if (!trimmed) return null;
  const d = new Date(trimmed);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

export function resetPostForm() {
  document.getElementById('post-form')?.reset();
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };
  setVal('edit-post-id', '');
  setVal('edit-post-old-url', '');
  setVal('edit-post-old-path', '');
  setVal('post-status', 'published');
  setVal('post-event-date', '');
  setVal('post-location', '');
  setVal('post-author', 'Ban Học Thuật ABC');

  const featuredEl = document.getElementById('post-is-featured');
  if (featuredEl) featuredEl.checked = false;

  document.getElementById('post-edit-image-hint')?.classList.add('hidden');
  document.getElementById('compress-status')?.classList.add('hidden');
  document.getElementById('video-upload-progress-wrap')?.classList.add('hidden');

  const heading = document.getElementById('post-form-heading');
  const submitBtn = document.getElementById('submit-post-btn');
  if (heading) heading.innerHTML = '<i class="fa-solid fa-pen-to-square text-amber-500"></i> Đăng Bài Viết / Sự Kiện';
  if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Xuất bản bài viết';
  document.getElementById('cancel-edit-post-btn')?.classList.add('hidden');
}

function startEditPost(id) {
  const post = cachedPosts.find((item) => String(item.id) === String(id));
  if (!post) return;

  const setVal = (elId, val) => {
    const el = document.getElementById(elId);
    if (el) el.value = val;
  };

  setVal('edit-post-id', String(post.id));
  setVal('edit-post-old-url', post.media_url || '');
  setVal('edit-post-old-path', post.file_path || '');
  setVal('post-category', post.category || 'su-kien');
  setVal('post-status', post.status || 'published');
  setVal('post-event-date', toDateTimeLocalValue(post.event_date));
  setVal('post-location', post.location || '');
  setVal('post-title', post.title || '');
  setVal('post-summary', post.summary || '');
  setVal('post-content', post.content || '');
  setVal('post-author', post.author || 'Ban Học Thuật ABC');
  setVal('post-external-url', post.file_path ? '' : (post.media_url || ''));

  const featuredEl = document.getElementById('post-is-featured');
  if (featuredEl) featuredEl.checked = Boolean(post.is_featured);

  const hint = document.getElementById('post-edit-image-hint');
  if (hint) {
    hint.textContent = post.media_url
      ? 'Đang giữ ảnh/video hiện tại. Chỉ chọn tệp mới nếu muốn thay đổi.'
      : 'Bài viết chưa có ảnh/video. Bạn có thể tải tệp mới lên.';
    hint.classList.remove('hidden');
  }

  const heading = document.getElementById('post-form-heading');
  const submitBtn = document.getElementById('submit-post-btn');
  if (heading) heading.innerHTML = '<i class="fa-solid fa-pen text-amber-500"></i> Chỉnh Sửa Bài Viết / Sự Kiện';
  if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Cập nhật bài viết';
  document.getElementById('cancel-edit-post-btn')?.classList.remove('hidden');
  document.getElementById('panel-news')?.scrollIntoView({ behavior: 'smooth' });
}

async function deletePost(id) {
  const post = cachedPosts.find((item) => String(item.id) === String(id));
  if (!post) return;
  if (!confirm('Bạn có chắc chắn muốn xóa bài viết này?')) return;

  const { error } = await NewsAPI.delete(post.id);
  if (error) {
    alert('Lỗi khi xóa bài: ' + error.message);
    return;
  }

  if (post.file_path) {
    try {
      await MediaAPI.removeFromSupabase(post.file_path);
    } catch (storageErr) {
      console.warn('Không thể xóa tệp Storage sau khi đã xóa bài:', storageErr);
    }
  }

  const editingId = document.getElementById('edit-post-id')?.value || '';
  if (String(editingId) === String(post.id)) {
    resetPostForm();
  }
  if (onDataChangedCallback) onDataChangedCallback();
  await loadPosts();
}

function renderPostThumbnail(post) {
  const rawUrl = String(post.media_url || '').trim();
  if (rawUrl && isSafeUrl(rawUrl) && isVideoUrl(rawUrl)) {
    return '<div class="w-20 h-20 rounded-lg bg-slate-900 text-amber-400 flex flex-col items-center justify-center shrink-0 text-xs font-bold gap-1"><i class="fa-solid fa-circle-play text-2xl"></i><span>VIDEO</span></div>';
  }
  if (rawUrl && isSafeUrl(rawUrl)) {
    return `<img src="${escapeAttr(rawUrl)}" alt="${escapeAttr(post.title || 'Ảnh bài viết')}" class="w-20 h-20 object-cover rounded-lg shrink-0 bg-slate-100" data-fallback-hide="true" />`;
  }
  return '<div class="w-20 h-20 rounded-lg bg-amber-50 text-amber-400 flex items-center justify-center shrink-0"><i class="fa-solid fa-newspaper text-2xl"></i></div>';
}

export async function loadPosts() {
  const listEl = document.getElementById('posts-list');
  const schemaBanner = document.getElementById('news-schema-banner');
  if (!listEl) return;

  const filterCat = document.getElementById('filter-category')?.value || 'all';
  const filterStatus = document.getElementById('filter-post-status')?.value || 'all';

  const { data, error, schemaLegacy } = await NewsAPI.getAll(filterCat, filterStatus);
  schemaBanner?.classList.toggle('hidden', !schemaLegacy);

  if (error) {
    listEl.innerHTML = `<p class="text-sm text-red-500">Lỗi tải dữ liệu: ${escapeHtml(error.message)}</p>`;
    return;
  }

  cachedPosts = Array.isArray(data) ? data : [];
  if (cachedPosts.length === 0) {
    listEl.innerHTML = '<p class="text-sm text-slate-400 text-center py-8">Chưa có bài viết nào khớp bộ lọc.</p>';
    return;
  }

  listEl.innerHTML = cachedPosts.map((post) => {
    const cat = CATEGORY_LABELS[post.category] || { text: post.category || 'Khác', badge: 'bg-slate-100 text-slate-700' };
    const statusKey = post.status || 'published';
    const statusMeta = STATUS_LABELS[statusKey] || STATUS_LABELS.published;
    const autoBadge = statusKey === 'published' ? getEventBadge(post) : null;
    const dateStr = formatNewsDate(post.created_at);
    const eventDateStr = post.event_date ? formatEventDateTime(post.event_date) : '';
    const safeId = escapeAttr(post.id);

    return `
      <div class="p-4 rounded-xl border border-slate-200 hover:border-amber-300 transition flex gap-3.5 items-start">
        ${renderPostThumbnail(post)}
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap mb-1">
            <span class="text-xs font-semibold px-2 py-0.5 rounded-md ${cat.badge}">${escapeHtml(cat.text)}</span>
            <span class="text-xs font-semibold px-2 py-0.5 rounded-md ${statusMeta.badge}">${escapeHtml(statusMeta.text)}</span>
            ${autoBadge ? `<span class="text-xs font-semibold px-2 py-0.5 rounded-md ${autoBadge.badgeClass}">${escapeHtml(autoBadge.label)}</span>` : ''}
            ${post.is_featured ? '<span class="text-xs font-bold px-2 py-0.5 rounded-md bg-amber-500 text-white"><i class="fa-solid fa-star mr-1"></i>Nổi bật</span>' : ''}
            <span class="text-xs text-slate-400">${escapeHtml(dateStr)} • ${escapeHtml(post.author || 'Ban Học Thuật ABC')}</span>
          </div>
          <h3 class="font-bold text-slate-800 text-sm line-clamp-1">${escapeHtml(post.title)}</h3>
          <p class="text-xs text-slate-500 line-clamp-2 mt-0.5">${escapeHtml(post.summary)}</p>
          ${(eventDateStr || post.location) ? `
            <div class="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] font-medium text-amber-800">
              ${eventDateStr ? `<span><i class="fa-regular fa-calendar mr-1"></i>${escapeHtml(eventDateStr)}</span>` : ''}
              ${post.location ? `<span><i class="fa-solid fa-location-dot mr-1"></i>${escapeHtml(post.location)}</span>` : ''}
            </div>
          ` : ''}
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-post-action="edit" data-post-id="${safeId}" title="Sửa bài viết"
            class="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button type="button" data-post-action="delete" data-post-id="${safeId}" title="Xóa bài viết"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function handlePostFormSubmit(event) {
  event.preventDefault();
  const btn = document.getElementById('submit-post-btn');
  const statusEl = document.getElementById('compress-status');
  const progressWrap = document.getElementById('video-upload-progress-wrap');
  const progressBar = document.getElementById('video-upload-progress-bar');
  const progressText = document.getElementById('video-upload-progress-text');

  const editId = document.getElementById('edit-post-id')?.value || '';
  const oldUrl = document.getElementById('edit-post-old-url')?.value || null;
  const oldPath = document.getElementById('edit-post-old-path')?.value || null;

  const category = document.getElementById('post-category')?.value || 'su-kien';
  const status = document.getElementById('post-status')?.value || 'published';
  const event_date = fromDateTimeLocalValue(document.getElementById('post-event-date')?.value || '');
  const location = (document.getElementById('post-location')?.value || '').trim() || null;
  const is_featured = Boolean(document.getElementById('post-is-featured')?.checked);
  const title = (document.getElementById('post-title')?.value || '').trim();
  const summary = (document.getElementById('post-summary')?.value || '').trim();
  const content = (document.getElementById('post-content')?.value || '').trim();
  const author = (document.getElementById('post-author')?.value || '').trim();
  const selectedFile = document.getElementById('post-image')?.files?.[0] || null;
  const externalUrl = (document.getElementById('post-external-url')?.value || '').trim();

  if (externalUrl && !isSafeUrl(externalUrl)) {
    alert('Liên kết media không hợp lệ. Vui lòng dùng đường dẫn http:// hoặc https://.');
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý & lưu...';
  }
  progressWrap?.classList.add('hidden');

  let newlyUploadedPath = null;
  let shouldDeleteOldPath = false;

  try {
    let mediaUrl = externalUrl || oldUrl;
    let filePath = externalUrl ? null : oldPath;

    if (selectedFile) {
      const isVideo = selectedFile.type.startsWith('video/') || /\.(mp4|mov|webm|avi)$/i.test(selectedFile.name);
      if (isVideo) {
        const sizeMB = (selectedFile.size / (1024 * 1024)).toFixed(1);
        progressWrap?.classList.remove('hidden');
        if (progressBar) progressBar.style.width = '0%';
        if (progressText) progressText.textContent = `Đang tải video (${sizeMB} MB) lên Cloudinary: 0%`;

        mediaUrl = await MediaAPI.uploadVideoToCloudinary(selectedFile, (percent) => {
          if (progressBar) progressBar.style.width = `${percent}%`;
          if (progressText) progressText.textContent = `Đang tải video (${sizeMB} MB) lên Cloudinary: ${percent}%`;
        });

        filePath = null;
        shouldDeleteOldPath = Boolean(oldPath);

        if (statusEl) {
          statusEl.textContent = `Đã tải video lên Cloudinary thành công (${sizeMB} MB)!`;
          statusEl.classList.remove('hidden');
        }
      } else {
        const uploaded = await MediaAPI.uploadImageToSupabase(selectedFile, category, 1200, 0.82);
        newlyUploadedPath = uploaded.filePath;
        if (statusEl) {
          statusEl.textContent = `Đã nén ảnh: ${uploaded.originalKB} KB → ${uploaded.compressedKB} KB (WebP)`;
          statusEl.classList.remove('hidden');
        }
        mediaUrl = uploaded.publicUrl;
        filePath = uploaded.filePath;
        shouldDeleteOldPath = Boolean(oldPath && oldPath !== uploaded.filePath);
      }
    } else if (externalUrl && oldPath) {
      shouldDeleteOldPath = true;
    }

    const payload = {
      category,
      status,
      event_date,
      location,
      is_featured,
      title,
      summary,
      content,
      author,
      media_url: mediaUrl,
      file_path: filePath
    };

    const { error } = editId ? await NewsAPI.update(editId, payload) : await NewsAPI.create(payload);
    if (error) {
      if (newlyUploadedPath) {
        try {
          await MediaAPI.removeFromSupabase(newlyUploadedPath);
        } catch (cleanupErr) {
          console.warn('Không thể dọn tệp mồ côi trên Storage:', cleanupErr);
        }
        newlyUploadedPath = null;
      }
      if (isMissingColumnError(error)) {
        throw new Error('Cơ sở dữ liệu chưa có cột sự kiện mới (status, event_date, location, is_featured). Vui lòng chạy migration backend/schema.sql trước khi lưu.');
      }
      throw error;
    }

    // DB write succeeded; safe to remove old Storage file now
    newlyUploadedPath = null;
    if (shouldDeleteOldPath && oldPath) {
      try {
        await MediaAPI.removeFromSupabase(oldPath);
      } catch (storageErr) {
        console.warn('Không thể xóa tệp cũ trên Storage sau khi cập nhật:', storageErr);
      }
    }

    alert(editId ? 'Cập nhật bài viết thành công!' : 'Lưu bài viết thành công!');
    resetPostForm();
    if (onDataChangedCallback) onDataChangedCallback();
    await loadPosts();
  } catch (err) {
    if (newlyUploadedPath) {
      try {
        await MediaAPI.removeFromSupabase(newlyUploadedPath);
      } catch (cleanupErr) {
        console.warn('Không thể dọn tệp mồ côi trên Storage:', cleanupErr);
      }
    }
    alert('Có lỗi xảy ra: ' + (err?.message || err));
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = (document.getElementById('edit-post-id')?.value || '')
        ? '<i class="fa-solid fa-check"></i> Cập nhật bài viết'
        : '<i class="fa-solid fa-paper-plane"></i> Xuất bản bài viết';
    }
  }
}

export function initNewsEventsManager({ onDataChanged } = {}) {
  onDataChangedCallback = typeof onDataChanged === 'function' ? onDataChanged : null;
  if (listenersBound) return;
  listenersBound = true;

  document.getElementById('post-form')?.addEventListener('submit', handlePostFormSubmit);
  document.getElementById('cancel-edit-post-btn')?.addEventListener('click', resetPostForm);
  document.getElementById('filter-category')?.addEventListener('change', loadPosts);
  document.getElementById('filter-post-status')?.addEventListener('change', loadPosts);

  document.getElementById('posts-list')?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-post-action]');
    if (!btn) return;
    const action = btn.dataset.postAction;
    const postId = btn.dataset.postId;
    if (!postId) return;

    if (action === 'edit') {
      startEditPost(postId);
    } else if (action === 'delete') {
      deletePost(postId);
    }
  });
}
