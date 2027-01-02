// Sources: backend/schema.sql (public.parent_reviews); src/admin/announcement-manager.js
import { MediaAPI } from '../shared/api/media.api.js';
import { ReviewsAPI } from '../shared/api/reviews.api.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { isSafeUrl, isVideoUrl } from '../shared/utils/media-url.js';

let adminReviewsCache = [];
let onDataChangedCallback = null;

function setReviewSchemaBanner(show) {
  const banner = document.getElementById('reviews-schema-banner');
  if (!banner) return;
  if (!show) {
    banner.classList.add('hidden');
    banner.innerHTML = '';
    return;
  }
  banner.classList.remove('hidden');
  banner.innerHTML = `
    <p class="font-bold text-amber-900 mb-1">
      <i class="fa-solid fa-triangle-exclamation text-amber-600 mr-1"></i>
      Chưa tạo bảng <code>public.parent_reviews</code> trên Supabase
    </p>
    <p class="text-amber-800">
      Vui lòng chạy <strong>Mục 10</strong> trong <code>backend/schema.sql</code> trên Supabase SQL Editor để kích hoạt chức năng thêm Cảm nhận phụ huynh &amp; Video.
    </p>
  `;
}

export function resetReviewForm() {
  document.getElementById('review-form')?.reset();
  const idEl = document.getElementById('edit-review-id');
  const oldUrlEl = document.getElementById('edit-review-old-url');
  const oldPathEl = document.getElementById('edit-review-old-path');
  const activeEl = document.getElementById('review-is-active');
  const orderEl = document.getElementById('review-sort-order');

  if (idEl) idEl.value = '';
  if (oldUrlEl) oldUrlEl.value = '';
  if (oldPathEl) oldPathEl.value = '';
  if (activeEl) activeEl.checked = true;
  if (orderEl) orderEl.value = '10';

  const heading = document.getElementById('review-form-heading');
  if (heading) {
    heading.innerHTML = '<i class="fa-solid fa-heart text-amber-500"></i> Thêm Cảm Nhận Phụ Huynh';
  }
  document.getElementById('cancel-edit-review-btn')?.classList.add('hidden');
  const hint = document.getElementById('review-edit-media-hint');
  if (hint) {
    hint.textContent = '';
    hint.classList.add('hidden');
  }
  const statusEl = document.getElementById('review-upload-status');
  if (statusEl) {
    statusEl.textContent = '';
    statusEl.classList.add('hidden');
  }
  const submitBtn = document.getElementById('submit-review-btn');
  if (submitBtn) {
    submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu cảm nhận phụ huynh';
  }
}

function startEditReview(id) {
  const item = adminReviewsCache.find((r) => String(r.id) === String(id));
  if (!item) return;

  document.getElementById('edit-review-id').value = item.id;
  document.getElementById('edit-review-old-url').value = item.media_url || '';
  document.getElementById('edit-review-old-path').value = item.file_path || '';
  document.getElementById('review-parent-name').value = item.parent_name || '';
  document.getElementById('review-student-info').value = item.student_info || '';
  document.getElementById('review-program-tag').value = item.program_tag || '';
  document.getElementById('review-quote').value = item.quote || '';
  document.getElementById('review-media-link').value = item.media_url || '';
  document.getElementById('review-external-link').value = item.external_link || '';
  document.getElementById('review-sort-order').value = item.sort_order ?? 10;
  document.getElementById('review-is-active').checked = item.is_active !== false;

  const heading = document.getElementById('review-form-heading');
  if (heading) {
    heading.innerHTML = '<i class="fa-solid fa-pen-to-square text-amber-500"></i> Chỉnh Sửa Cảm Nhận';
  }
  document.getElementById('cancel-edit-review-btn')?.classList.remove('hidden');

  const hint = document.getElementById('review-edit-media-hint');
  if (hint && item.media_url) {
    hint.textContent = 'Đang giữ video/ảnh hiện tại. Tải tệp mới hoặc đổi link ở ô bên dưới nếu muốn thay.';
    hint.classList.remove('hidden');
  }

  const submitBtn = document.getElementById('submit-review-btn');
  if (submitBtn) {
    submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Cập nhật cảm nhận';
  }

  document.getElementById('review-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function toggleReviewActive(id, nextActive) {
  const { error } = await ReviewsAPI.update(id, { is_active: nextActive });
  if (error) {
    alert(`Lỗi cập nhật trạng thái: ${error.message}`);
    return;
  }
  await loadReviewsAdmin();
}

async function deleteReview(id) {
  const item = adminReviewsCache.find((r) => String(r.id) === String(id));
  if (!item) return;
  if (!confirm(`Xóa cảm nhận của "${item.parent_name}"?`)) return;

  if (item.file_path) {
    await MediaAPI.safeRemoveFromSupabase(item.file_path, 'parent_reviews');
  }

  const { error } = await ReviewsAPI.delete(id);
  if (error) {
    alert(`Lỗi xóa: ${error.message}`);
    return;
  }

  if (document.getElementById('edit-review-id')?.value === String(id)) {
    resetReviewForm();
  }
  await loadReviewsAdmin();
  if (typeof onDataChangedCallback === 'function') onDataChangedCallback();
}

function renderReviewsAdminList() {
  const listEl = document.getElementById('reviews-admin-list');
  if (!listEl) return;

  if (adminReviewsCache.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-8 text-slate-500 text-sm bg-amber-50/40 rounded-2xl border border-amber-100">
        Chưa có cảm nhận phụ huynh nào. Hãy thêm video hoặc lời chia sẻ đầu tiên ở khung bên trái!
      </div>
    `;
    return;
  }

  listEl.innerHTML = adminReviewsCache
    .map((item) => {
      const hasMedia = Boolean(item.media_url && isSafeUrl(item.media_url));
      const isVid = hasMedia && isVideoUrl(item.media_url);
      const isActive = item.is_active !== false;

      const thumbHtml = isVid
        ? `<div class="w-16 h-16 rounded-xl bg-slate-900 text-amber-300 flex flex-col items-center justify-center shrink-0 text-[10px] font-bold gap-1">
             <i class="fa-solid fa-play text-sm"></i><span>VIDEO</span>
           </div>`
        : hasMedia
          ? `<img src="${escapeAttr(item.media_url)}" alt="${escapeAttr(item.parent_name)}" class="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200" />`
          : `<div class="w-16 h-16 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 text-lg">
               <i class="fa-solid fa-quote-left"></i>
             </div>`;

      return `
        <div class="p-3.5 rounded-2xl border ${isActive ? 'border-slate-200 bg-white' : 'border-slate-200/70 bg-slate-50 opacity-75'} flex items-start gap-3">
          ${thumbHtml}
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-1.5 mb-1">
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}">
                ${isActive ? 'Đang hiển thị' : 'Đang ẩn'}
              </span>
              ${
                item.program_tag
                  ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">${escapeHtml(item.program_tag)}</span>`
                  : ''
              }
              <span class="text-[10px] text-slate-400">Thứ tự: ${escapeHtml(String(item.sort_order ?? 10))}</span>
            </div>
            <p class="font-bold text-sm text-slate-800 truncate">${escapeHtml(item.parent_name)}</p>
            ${item.student_info ? `<p class="text-xs text-slate-500 truncate">${escapeHtml(item.student_info)}</p>` : ''}
            ${item.quote ? `<p class="text-xs text-slate-600 line-clamp-2 mt-1 italic">“${escapeHtml(item.quote)}”</p>` : ''}
            ${
              item.external_link && isSafeUrl(item.external_link)
                ? `<a href="${escapeAttr(item.external_link)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline mt-1">
                     <i class="fa-solid fa-link text-[10px]"></i> Link đính kèm
                   </a>`
                : ''
            }
          </div>
          <div class="flex flex-col gap-1.5 shrink-0">
            <button type="button" data-review-edit="${escapeAttr(item.id)}" title="Sửa"
              class="w-8 h-8 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 flex items-center justify-center transition cursor-pointer">
              <i class="fa-solid fa-pen text-xs"></i>
            </button>
            <button type="button" data-review-toggle="${escapeAttr(item.id)}" data-review-next="${isActive ? '0' : '1'}"
              title="${isActive ? 'Ẩn khỏi web' : 'Hiện trên web'}"
              class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition cursor-pointer">
              <i class="fa-solid ${isActive ? 'fa-eye-slash' : 'fa-eye'} text-xs"></i>
            </button>
            <button type="button" data-review-delete="${escapeAttr(item.id)}" title="Xóa"
              class="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition cursor-pointer">
              <i class="fa-solid fa-trash text-xs"></i>
            </button>
          </div>
        </div>
      `;
    })
    .join('');
}

export async function loadReviewsAdmin() {
  const listEl = document.getElementById('reviews-admin-list');
  if (listEl) {
    listEl.innerHTML = '<p class="text-sm text-slate-500 text-center py-6">Đang tải danh sách cảm nhận...</p>';
  }

  const { data, error, missingTable } = await ReviewsAPI.getAll(false);
  if (missingTable) {
    setReviewSchemaBanner(true);
    adminReviewsCache = [];
    renderReviewsAdminList();
    return;
  }

  setReviewSchemaBanner(false);
  if (error) {
    if (listEl) {
      listEl.innerHTML = `<p class="text-sm text-red-600 text-center py-6">Lỗi tải dữ liệu: ${escapeHtml(error.message)}</p>`;
    }
    return;
  }

  adminReviewsCache = Array.isArray(data) ? data : [];
  renderReviewsAdminList();
}

async function handleReviewSubmit(event) {
  event.preventDefault();

  const btn = document.getElementById('submit-review-btn');
  const statusEl = document.getElementById('review-upload-status');
  const editId = document.getElementById('edit-review-id')?.value.trim() || '';
  const oldUrl = document.getElementById('edit-review-old-url')?.value.trim() || '';
  const oldPath = document.getElementById('edit-review-old-path')?.value.trim() || '';

  const parentName = document.getElementById('review-parent-name')?.value.trim() || '';
  const studentInfo = document.getElementById('review-student-info')?.value.trim() || '';
  const programTag = document.getElementById('review-program-tag')?.value.trim() || '';
  const quote = document.getElementById('review-quote')?.value.trim() || '';
  const manualMediaLink = document.getElementById('review-media-link')?.value.trim() || '';
  const externalLink = document.getElementById('review-external-link')?.value.trim() || '';
  const sortOrder = Number.parseInt(document.getElementById('review-sort-order')?.value || '10', 10) || 10;
  const isActive = Boolean(document.getElementById('review-is-active')?.checked);
  const fileInput = document.getElementById('review-media-file');
  const file = fileInput?.files?.[0] || null;

  if (!parentName) {
    alert('Vui lòng nhập tên phụ huynh.');
    return;
  }
  if (manualMediaLink && !isSafeUrl(manualMediaLink)) {
    alert('Đường dẫn video/ảnh không hợp lệ. Chỉ chấp nhận link https:// hoặc http://.');
    return;
  }
  if (externalLink && !isSafeUrl(externalLink)) {
    alert('Đường link chia sẻ gốc không hợp lệ. Chỉ chấp nhận link https:// hoặc http://.');
    return;
  }

  const originalBtnHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý & lưu...';
  }

  let mediaUrl = manualMediaLink || oldUrl;
  let filePath = manualMediaLink && manualMediaLink !== oldUrl ? '' : oldPath;

  try {
    if (file) {
      const isVideoFile = file.type.startsWith('video/');
      if (statusEl) {
        statusEl.classList.remove('hidden');
        statusEl.textContent = isVideoFile ? 'Đang tải video lên Cloudinary (0%)...' : 'Đang nén ảnh WebP & tải lên Supabase...';
      }

      if (isVideoFile) {
        mediaUrl = await MediaAPI.uploadVideoToCloudinary(file, (pct) => {
          if (statusEl) statusEl.textContent = `Đang tải video lên Cloudinary (${pct}%)...`;
        });
        filePath = '';
      } else {
        const uploaded = await MediaAPI.uploadImageToSupabase(file, 'reviews', 1200, 0.82);
        mediaUrl = uploaded.publicUrl;
        filePath = uploaded.filePath;
        if (statusEl) {
          statusEl.textContent = `Đã nén ảnh ${uploaded.originalKB}KB → ${uploaded.compressedKB}KB`;
        }
      }

      if (oldPath && oldPath !== filePath) {
        await MediaAPI.safeRemoveFromSupabase(oldPath, 'parent_reviews replace');
      }
    }

    const payload = {
      parent_name: parentName,
      student_info: studentInfo,
      program_tag: programTag,
      quote,
      media_url: mediaUrl,
      file_path: filePath,
      external_link: externalLink,
      sort_order: sortOrder,
      is_active: isActive
    };

    const { error } = editId
      ? await ReviewsAPI.update(editId, payload)
      : await ReviewsAPI.create(payload);

    if (error) {
      alert(`Có lỗi xảy ra: ${error.message}`);
      return;
    }

    resetReviewForm();
    await loadReviewsAdmin();
    if (typeof onDataChangedCallback === 'function') onDataChangedCallback();
    alert(editId ? 'Đã cập nhật cảm nhận phụ huynh!' : 'Đã thêm cảm nhận phụ huynh mới lên website!');
  } catch (err) {
    alert(`Lỗi tải tệp hoặc lưu dữ liệu: ${err?.message || err}`);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalBtnHtml;
    }
  }
}

export function initReviewManager({ onDataChanged } = {}) {
  onDataChangedCallback = onDataChanged || null;

  document.getElementById('review-form')?.addEventListener('submit', handleReviewSubmit);
  document.getElementById('cancel-edit-review-btn')?.addEventListener('click', resetReviewForm);

  document.getElementById('reviews-admin-list')?.addEventListener('click', (event) => {
    const editBtn = event.target.closest('[data-review-edit]');
    if (editBtn) {
      startEditReview(editBtn.dataset.reviewEdit);
      return;
    }

    const toggleBtn = event.target.closest('[data-review-toggle]');
    if (toggleBtn) {
      toggleReviewActive(toggleBtn.dataset.reviewToggle, toggleBtn.dataset.reviewNext === '1');
      return;
    }

    const deleteBtn = event.target.closest('[data-review-delete]');
    if (deleteBtn) {
      deleteReview(deleteBtn.dataset.reviewDelete);
    }
  });
}
