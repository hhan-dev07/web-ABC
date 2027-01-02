// Sources: backend/schema.sql (public.experiences); src/admin/review-manager.js
import { ExperiencesAPI } from '../shared/api/experiences.api.js';
import { MediaAPI } from '../shared/api/media.api.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { isSafeUrl, isVideoUrl } from '../shared/utils/media-url.js';

let adminExperiencesCache = [];
let onDataChangedCallback = null;

function setExperienceSchemaBanner(show) {
  const banner = document.getElementById('experiences-schema-banner');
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
      Chưa tạo bảng <code>public.experiences</code> trên Supabase
    </p>
    <p class="text-amber-800">
      Vui lòng chạy <strong>Mục 11</strong> trong <code>backend/schema.sql</code> trên Supabase SQL Editor để lưu &amp; quản lý Ảnh/Video trải nghiệm thực tế.
    </p>
  `;
}

export function resetExperienceForm() {
  document.getElementById('experience-form')?.reset();
  const idEl = document.getElementById('edit-experience-id');
  const oldUrlEl = document.getElementById('edit-experience-old-url');
  const oldPathEl = document.getElementById('edit-experience-old-path');
  const activeEl = document.getElementById('experience-is-active');
  const orderEl = document.getElementById('experience-sort-order');

  if (idEl) idEl.value = '';
  if (oldUrlEl) oldUrlEl.value = '';
  if (oldPathEl) oldPathEl.value = '';
  if (activeEl) activeEl.checked = true;
  if (orderEl) orderEl.value = '10';

  const heading = document.getElementById('experience-form-heading');
  if (heading) {
    heading.innerHTML = '<i class="fa-solid fa-photo-film text-amber-500"></i> Thêm Ảnh / Video Trải Nghiệm';
  }
  document.getElementById('cancel-edit-experience-btn')?.classList.add('hidden');
  const hint = document.getElementById('experience-edit-media-hint');
  if (hint) {
    hint.textContent = '';
    hint.classList.add('hidden');
  }
  const statusEl = document.getElementById('experience-upload-status');
  if (statusEl) {
    statusEl.textContent = '';
    statusEl.classList.add('hidden');
  }
  const submitBtn = document.getElementById('submit-experience-btn');
  if (submitBtn) {
    submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu trải nghiệm';
  }
}

function startEditExperience(id) {
  const item = adminExperiencesCache.find((e) => String(e.id) === String(id));
  if (!item) return;

  document.getElementById('edit-experience-id').value = item.id;
  document.getElementById('edit-experience-old-url').value = item.media_url || '';
  document.getElementById('edit-experience-old-path').value = item.file_path || '';
  document.getElementById('experience-title').value = item.title || '';
  document.getElementById('experience-subtitle').value = item.subtitle || '';
  document.getElementById('experience-media-link').value = item.media_url || '';
  document.getElementById('experience-external-link').value = item.external_link || '';
  document.getElementById('experience-sort-order').value = item.sort_order ?? 10;
  document.getElementById('experience-is-active').checked = item.is_active !== false;

  const heading = document.getElementById('experience-form-heading');
  if (heading) {
    heading.innerHTML = '<i class="fa-solid fa-pen-to-square text-amber-500"></i> Chỉnh Sửa Trải Nghiệm';
  }
  document.getElementById('cancel-edit-experience-btn')?.classList.remove('hidden');

  const hint = document.getElementById('experience-edit-media-hint');
  if (hint && item.media_url) {
    hint.textContent = 'Đang giữ ảnh/video hiện tại. Tải tệp mới hoặc đổi link ở ô bên dưới nếu muốn thay.';
    hint.classList.remove('hidden');
  }

  const submitBtn = document.getElementById('submit-experience-btn');
  if (submitBtn) {
    submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Cập nhật trải nghiệm';
  }

  document.getElementById('experience-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function toggleExperienceActive(id, nextActive) {
  const { error } = await ExperiencesAPI.update(id, { is_active: nextActive });
  if (error) {
    alert(`Lỗi cập nhật trạng thái: ${error.message}`);
    return;
  }
  await loadExperiencesAdmin();
}

async function deleteExperience(id) {
  const item = adminExperiencesCache.find((e) => String(e.id) === String(id));
  if (!item) return;
  if (!confirm(`Xóa mục trải nghiệm "${item.title}"?`)) return;

  if (item.file_path) {
    await MediaAPI.safeRemoveFromSupabase(item.file_path, 'experiences');
  }

  const { error } = await ExperiencesAPI.delete(id);
  if (error) {
    alert(`Lỗi xóa: ${error.message}`);
    return;
  }

  if (document.getElementById('edit-experience-id')?.value === String(id)) {
    resetExperienceForm();
  }
  await loadExperiencesAdmin();
  if (typeof onDataChangedCallback === 'function') onDataChangedCallback();
}

function renderExperiencesAdminList() {
  const listEl = document.getElementById('experiences-admin-list');
  if (!listEl) return;

  if (adminExperiencesCache.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-8 text-slate-500 text-sm bg-amber-50/40 rounded-2xl border border-amber-100">
        Chưa có ảnh/video trải nghiệm nào trong database (trang chủ đang hiển thị 6 ảnh mẫu mặc định). Khi bạn thêm mục đầu tiên ở bên trái, web sẽ hiển thị danh sách của bạn!
      </div>
    `;
    return;
  }

  const activeCount = adminExperiencesCache.filter((i) => i.is_active !== false).length;
  const layoutHint =
    activeCount > 4
      ? `<p class="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 mb-3"><i class="fa-solid fa-layer-group mr-1.5"></i>Đang có <strong>${activeCount}</strong> mục hiển thị → Tự động xếp <strong>2 hàng xen kẽ kéo ngang</strong> (hàng trên đủ ≥ 4 mục).</p>`
      : `<p class="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-3"><i class="fa-solid fa-circle-info mr-1.5"></i>Đang có <strong>${activeCount}</strong> mục hiển thị → Hiện 1 hàng ngang. Thêm từ <strong>5 mục trở lên</strong> để tự tách 2 hàng xen kẽ kiểu DOL.</p>`;

  listEl.innerHTML =
    layoutHint +
    adminExperiencesCache
      .map((item) => {
        const hasMedia = Boolean(item.media_url && isSafeUrl(item.media_url));
        const isVid = hasMedia && isVideoUrl(item.media_url);
        const isActive = item.is_active !== false;

        const thumbHtml = isVid
          ? `<div class="w-16 h-16 rounded-xl bg-slate-900 text-amber-300 flex flex-col items-center justify-center shrink-0 text-[10px] font-bold gap-1">
               <i class="fa-solid fa-play text-sm"></i><span>VIDEO</span>
             </div>`
          : hasMedia
            ? `<img src="${escapeAttr(item.media_url)}" alt="${escapeAttr(item.title)}" class="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200" />`
            : `<div class="w-16 h-16 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 text-lg">
                 <i class="fa-solid fa-image"></i>
               </div>`;

        return `
          <div class="p-3.5 rounded-2xl border ${isActive ? 'border-slate-200 bg-white' : 'border-slate-200/70 bg-slate-50 opacity-75'} flex items-start gap-3">
            ${thumbHtml}
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-1.5 mb-1">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}">
                  ${isActive ? 'Đang hiển thị' : 'Đang ẩn'}
                </span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isVid ? 'bg-slate-900 text-amber-300' : 'bg-amber-100 text-amber-900'}">
                  ${isVid ? 'Video' : 'Hình ảnh'}
                </span>
                <span class="text-[10px] text-slate-400">Thứ tự: ${escapeHtml(String(item.sort_order ?? 10))}</span>
              </div>
              <p class="font-bold text-sm text-slate-800 truncate">${escapeHtml(item.title)}</p>
              ${item.subtitle ? `<p class="text-xs text-slate-500 line-clamp-2 mt-0.5">${escapeHtml(item.subtitle)}</p>` : ''}
            </div>
            <div class="flex flex-col gap-1.5 shrink-0">
              <button type="button" data-experience-edit="${escapeAttr(item.id)}" title="Sửa"
                class="w-8 h-8 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 flex items-center justify-center transition cursor-pointer">
                <i class="fa-solid fa-pen text-xs"></i>
              </button>
              <button type="button" data-experience-toggle="${escapeAttr(item.id)}" data-experience-next="${isActive ? '0' : '1'}"
                title="${isActive ? 'Ẩn khỏi web' : 'Hiện trên web'}"
                class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition cursor-pointer">
                <i class="fa-solid ${isActive ? 'fa-eye-slash' : 'fa-eye'} text-xs"></i>
              </button>
              <button type="button" data-experience-delete="${escapeAttr(item.id)}" title="Xóa"
                class="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition cursor-pointer">
                <i class="fa-solid fa-trash text-xs"></i>
              </button>
            </div>
          </div>
        `;
      })
      .join('');
}

export async function loadExperiencesAdmin() {
  const listEl = document.getElementById('experiences-admin-list');
  if (listEl) {
    listEl.innerHTML = '<p class="text-sm text-slate-500 text-center py-6">Đang tải danh sách trải nghiệm...</p>';
  }

  const { data, error, missingTable } = await ExperiencesAPI.getAll(false);
  if (missingTable) {
    setExperienceSchemaBanner(true);
    adminExperiencesCache = [];
    renderExperiencesAdminList();
    return;
  }

  setExperienceSchemaBanner(false);
  if (error) {
    if (listEl) {
      listEl.innerHTML = `<p class="text-sm text-red-600 text-center py-6">Lỗi tải dữ liệu: ${escapeHtml(error.message)}</p>`;
    }
    return;
  }

  adminExperiencesCache = Array.isArray(data) ? data : [];
  renderExperiencesAdminList();
}

async function handleExperienceSubmit(event) {
  event.preventDefault();

  const btn = document.getElementById('submit-experience-btn');
  const statusEl = document.getElementById('experience-upload-status');
  const editId = document.getElementById('edit-experience-id')?.value.trim() || '';
  const oldUrl = document.getElementById('edit-experience-old-url')?.value.trim() || '';
  const oldPath = document.getElementById('edit-experience-old-path')?.value.trim() || '';

  const title = document.getElementById('experience-title')?.value.trim() || '';
  const subtitle = document.getElementById('experience-subtitle')?.value.trim() || '';
  const manualMediaLink = document.getElementById('experience-media-link')?.value.trim() || '';
  const externalLink = document.getElementById('experience-external-link')?.value.trim() || '';
  const sortOrder = Number.parseInt(document.getElementById('experience-sort-order')?.value || '10', 10) || 10;
  const isActive = Boolean(document.getElementById('experience-is-active')?.checked);
  const fileInput = document.getElementById('experience-media-file');
  const file = fileInput?.files?.[0] || null;

  if (!title) {
    alert('Vui lòng nhập tiêu đề / chú thích ngắn cho ảnh hoặc video.');
    return;
  }
  if (!file && !manualMediaLink && !oldUrl) {
    alert('Vui lòng tải lên 1 ảnh/video hoặc dán đường link Video/Ảnh.');
    return;
  }
  if (manualMediaLink && !isSafeUrl(manualMediaLink)) {
    alert('Đường link ảnh/video không hợp lệ. Chỉ chấp nhận https:// hoặc http://.');
    return;
  }
  if (externalLink && !isSafeUrl(externalLink)) {
    alert('Đường link xem thêm không hợp lệ. Chỉ chấp nhận https:// hoặc http://.');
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
        statusEl.textContent = isVideoFile
          ? 'Đang tải video lên Cloudinary (0%)...'
          : 'Đang nén ảnh WebP & tải lên Supabase...';
      }

      if (isVideoFile) {
        mediaUrl = await MediaAPI.uploadVideoToCloudinary(file, (pct) => {
          if (statusEl) statusEl.textContent = `Đang tải video lên Cloudinary (${pct}%)...`;
        });
        filePath = '';
      } else {
        const uploaded = await MediaAPI.uploadImageToSupabase(file, 'experiences', 1200, 0.82);
        mediaUrl = uploaded.publicUrl;
        filePath = uploaded.filePath;
        if (statusEl) {
          statusEl.textContent = `Đã nén ảnh ${uploaded.originalKB}KB → ${uploaded.compressedKB}KB`;
        }
      }

      if (oldPath && oldPath !== filePath) {
        await MediaAPI.safeRemoveFromSupabase(oldPath, 'experiences replace');
      }
    }

    const payload = {
      title,
      subtitle,
      media_url: mediaUrl,
      file_path: filePath,
      external_link: externalLink,
      sort_order: sortOrder,
      is_active: isActive
    };

    const { error } = editId
      ? await ExperiencesAPI.update(editId, payload)
      : await ExperiencesAPI.create(payload);

    if (error) {
      alert(`Có lỗi xảy ra: ${error.message}`);
      return;
    }

    resetExperienceForm();
    await loadExperiencesAdmin();
    if (typeof onDataChangedCallback === 'function') onDataChangedCallback();
    alert(editId ? 'Đã cập nhật trải nghiệm!' : 'Đã thêm ảnh/video trải nghiệm lên website!');
  } catch (err) {
    alert(`Lỗi tải tệp hoặc lưu dữ liệu: ${err?.message || err}`);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalBtnHtml;
    }
  }
}

export function initExperienceManager({ onDataChanged } = {}) {
  onDataChangedCallback = onDataChanged || null;

  document.getElementById('experience-form')?.addEventListener('submit', handleExperienceSubmit);
  document.getElementById('cancel-edit-experience-btn')?.addEventListener('click', resetExperienceForm);

  document.getElementById('experiences-admin-list')?.addEventListener('click', (event) => {
    const editBtn = event.target.closest('[data-experience-edit]');
    if (editBtn) {
      startEditExperience(editBtn.dataset.experienceEdit);
      return;
    }

    const toggleBtn = event.target.closest('[data-experience-toggle]');
    if (toggleBtn) {
      toggleExperienceActive(toggleBtn.dataset.experienceToggle, toggleBtn.dataset.experienceNext === '1');
      return;
    }

    const deleteBtn = event.target.closest('[data-experience-delete]');
    if (deleteBtn) {
      deleteExperience(deleteBtn.dataset.experienceDelete);
    }
  });
}
