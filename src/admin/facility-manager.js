// Sources: backend/schema.sql (public.facilities); src/admin/experience-manager.js
import { FacilitiesAPI } from '../shared/api/facilities.api.js';
import { MediaAPI } from '../shared/api/media.api.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';

let adminFacilitiesCache = [];
let onDataChangedCallback = null;

function setFacilitySchemaBanner(show) {
  const banner = document.getElementById('facilities-schema-banner');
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
      Chưa tạo bảng <code>public.facilities</code> trên Supabase
    </p>
    <p class="text-amber-800">
      Vui lòng chạy <strong>Mục 12</strong> trong <code>backend/schema.sql</code> trên Supabase SQL Editor để quản lý ảnh Cơ sở vật chất.
    </p>
  `;
}

export function resetFacilityForm() {
  document.getElementById('facility-form')?.reset();
  const idEl = document.getElementById('edit-facility-id');
  const oldUrlEl = document.getElementById('edit-facility-old-url');
  const oldPathEl = document.getElementById('edit-facility-old-path');
  const activeEl = document.getElementById('facility-is-active');
  const orderEl = document.getElementById('facility-sort-order');

  if (idEl) idEl.value = '';
  if (oldUrlEl) oldUrlEl.value = '';
  if (oldPathEl) oldPathEl.value = '';
  if (activeEl) activeEl.checked = true;
  if (orderEl) orderEl.value = '10';

  const heading = document.getElementById('facility-form-heading');
  if (heading) {
    heading.innerHTML = '<i class="fa-solid fa-building text-amber-500"></i> Thêm Ảnh Cơ Sở Vật Chất';
  }
  document.getElementById('cancel-edit-facility-btn')?.classList.add('hidden');
  const hint = document.getElementById('facility-edit-image-hint');
  if (hint) {
    hint.textContent = '';
    hint.classList.add('hidden');
  }
  const statusEl = document.getElementById('facility-upload-status');
  if (statusEl) {
    statusEl.textContent = '';
    statusEl.classList.add('hidden');
  }
  const submitBtn = document.getElementById('submit-facility-btn');
  if (submitBtn) {
    submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu ảnh cơ sở vật chất';
  }
}

function startEditFacility(id) {
  const item = adminFacilitiesCache.find((f) => String(f.id) === String(id));
  if (!item) return;

  document.getElementById('edit-facility-id').value = item.id;
  document.getElementById('edit-facility-old-url').value = item.image_url || '';
  document.getElementById('edit-facility-old-path').value = item.file_path || '';
  document.getElementById('facility-title').value = item.title || '';
  document.getElementById('facility-description').value = item.description || '';
  document.getElementById('facility-image-link').value = item.image_url || '';
  document.getElementById('facility-sort-order').value = item.sort_order ?? 10;
  document.getElementById('facility-is-active').checked = item.is_active !== false;

  const heading = document.getElementById('facility-form-heading');
  if (heading) {
    heading.innerHTML = '<i class="fa-solid fa-pen-to-square text-amber-500"></i> Chỉnh Sửa Ảnh Cơ Sở Vật Chất';
  }
  document.getElementById('cancel-edit-facility-btn')?.classList.remove('hidden');

  const hint = document.getElementById('facility-edit-image-hint');
  if (hint && item.image_url) {
    hint.textContent = 'Đang giữ ảnh hiện tại. Chọn tệp mới hoặc đổi link ảnh nếu muốn thay.';
    hint.classList.remove('hidden');
  }

  const submitBtn = document.getElementById('submit-facility-btn');
  if (submitBtn) {
    submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Cập nhật ảnh';
  }

  document.getElementById('facility-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function toggleFacilityActive(id, nextActive) {
  const { error } = await FacilitiesAPI.update(id, { is_active: nextActive });
  if (error) {
    alert(`Lỗi cập nhật trạng thái: ${error.message}`);
    return;
  }
  await loadFacilitiesAdmin();
}

async function deleteFacility(id) {
  const item = adminFacilitiesCache.find((f) => String(f.id) === String(id));
  if (!item) return;
  if (!confirm(`Xóa ảnh "${item.title}" khỏi Cơ sở vật chất?`)) return;

  if (item.file_path) {
    await MediaAPI.safeRemoveFromSupabase(item.file_path, 'facilities');
  }

  const { error } = await FacilitiesAPI.delete(id);
  if (error) {
    alert(`Lỗi xóa: ${error.message}`);
    return;
  }

  if (document.getElementById('edit-facility-id')?.value === String(id)) {
    resetFacilityForm();
  }
  await loadFacilitiesAdmin();
  if (typeof onDataChangedCallback === 'function') onDataChangedCallback();
}

function renderFacilitiesAdminList() {
  const listEl = document.getElementById('facilities-admin-list');
  if (!listEl) return;

  if (adminFacilitiesCache.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-8 text-slate-500 text-sm bg-amber-50/40 rounded-2xl border border-amber-100">
        Chưa có ảnh cơ sở vật chất nào trong database. Hãy tải ảnh lên ở khung bên trái (tự xếp 4 ảnh/hàng × 2 hàng)!
      </div>
    `;
    return;
  }

  const activeCount = adminFacilitiesCache.filter((i) => i.is_active !== false).length;
  const infoBar = `
    <p class="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-3">
      <i class="fa-solid fa-table-cells-large mr-1.5 text-amber-600"></i>
      Đang hiển thị <strong>${Math.min(activeCount, 8)}/${activeCount}</strong> ảnh đầu tiên trên lưới <strong>4 ảnh/hàng × 2 hàng</strong>${activeCount > 8 ? ' (các ảnh còn lại xem qua nút "Xem thêm")' : ''}.
    </p>
  `;

  listEl.innerHTML =
    infoBar +
    adminFacilitiesCache
      .map((item) => {
        const isActive = item.is_active !== false;
        const safeImg = item.image_url && isSafeUrl(item.image_url) ? item.image_url : '';

        return `
          <div class="p-3.5 rounded-2xl border ${isActive ? 'border-slate-200 bg-white' : 'border-slate-200/70 bg-slate-50 opacity-75'} flex items-start gap-3">
            ${
              safeImg
                ? `<img src="${escapeAttr(safeImg)}" alt="${escapeAttr(item.title)}" class="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200" />`
                : `<div class="w-16 h-16 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 text-lg"><i class="fa-solid fa-image"></i></div>`
            }
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-1.5 mb-1">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}">
                  ${isActive ? 'Đang hiển thị' : 'Đang ẩn'}
                </span>
                <span class="text-[10px] text-slate-400">Thứ tự: ${escapeHtml(String(item.sort_order ?? 10))}</span>
              </div>
              <p class="font-bold text-sm text-slate-800 truncate">${escapeHtml(item.title)}</p>
              ${item.description ? `<p class="text-xs text-slate-500 line-clamp-2 mt-0.5">${escapeHtml(item.description)}</p>` : ''}
            </div>
            <div class="flex flex-col gap-1.5 shrink-0">
              <button type="button" data-facility-edit="${escapeAttr(item.id)}" title="Sửa"
                class="w-8 h-8 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 flex items-center justify-center transition cursor-pointer">
                <i class="fa-solid fa-pen text-xs"></i>
              </button>
              <button type="button" data-facility-toggle="${escapeAttr(item.id)}" data-facility-next="${isActive ? '0' : '1'}"
                title="${isActive ? 'Ẩn khỏi web' : 'Hiện trên web'}"
                class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition cursor-pointer">
                <i class="fa-solid ${isActive ? 'fa-eye-slash' : 'fa-eye'} text-xs"></i>
              </button>
              <button type="button" data-facility-delete="${escapeAttr(item.id)}" title="Xóa"
                class="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition cursor-pointer">
                <i class="fa-solid fa-trash text-xs"></i>
              </button>
            </div>
          </div>
        `;
      })
      .join('');
}

export async function loadFacilitiesAdmin() {
  const listEl = document.getElementById('facilities-admin-list');
  if (listEl) {
    listEl.innerHTML = '<p class="text-sm text-slate-500 text-center py-6">Đang tải ảnh cơ sở vật chất...</p>';
  }

  const { data, error, missingTable } = await FacilitiesAPI.getAll(false);
  if (missingTable) {
    setFacilitySchemaBanner(true);
    adminFacilitiesCache = [];
    renderFacilitiesAdminList();
    return;
  }

  setFacilitySchemaBanner(false);
  if (error) {
    if (listEl) {
      listEl.innerHTML = `<p class="text-sm text-red-600 text-center py-6">Lỗi tải dữ liệu: ${escapeHtml(error.message)}</p>`;
    }
    return;
  }

  adminFacilitiesCache = Array.isArray(data) ? data : [];
  renderFacilitiesAdminList();
}

async function handleFacilitySubmit(event) {
  event.preventDefault();

  const btn = document.getElementById('submit-facility-btn');
  const statusEl = document.getElementById('facility-upload-status');
  const editId = document.getElementById('edit-facility-id')?.value.trim() || '';
  const oldUrl = document.getElementById('edit-facility-old-url')?.value.trim() || '';
  const oldPath = document.getElementById('edit-facility-old-path')?.value.trim() || '';

  const title = document.getElementById('facility-title')?.value.trim() || '';
  const description = document.getElementById('facility-description')?.value.trim() || '';
  const manualImageLink = document.getElementById('facility-image-link')?.value.trim() || '';
  const sortOrder = Number.parseInt(document.getElementById('facility-sort-order')?.value || '10', 10) || 10;
  const isActive = Boolean(document.getElementById('facility-is-active')?.checked);
  const fileInput = document.getElementById('facility-image-file');
  const file = fileInput?.files?.[0] || null;

  if (!title) {
    alert('Vui lòng nhập tiêu đề / chú thích cho ảnh cơ sở vật chất.');
    return;
  }
  if (!file && !manualImageLink && !oldUrl) {
    alert('Vui lòng tải ảnh lên hoặc dán đường link ảnh.');
    return;
  }
  if (manualImageLink && !isSafeUrl(manualImageLink)) {
    alert('Đường link ảnh không hợp lệ. Chỉ chấp nhận https:// hoặc http://.');
    return;
  }

  const originalBtnHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang nén & lưu ảnh...';
  }

  let imageUrl = manualImageLink || oldUrl;
  let filePath = manualImageLink && manualImageLink !== oldUrl ? '' : oldPath;

  try {
    if (file) {
      if (statusEl) {
        statusEl.classList.remove('hidden');
        statusEl.textContent = 'Đang nén ảnh WebP & tải lên Supabase...';
      }
      const uploaded = await MediaAPI.uploadImageToSupabase(file, 'facilities', 1200, 0.82);
      imageUrl = uploaded.publicUrl;
      filePath = uploaded.filePath;
      if (statusEl) {
        statusEl.textContent = `Đã nén ảnh ${uploaded.originalKB}KB → ${uploaded.compressedKB}KB`;
      }

      if (oldPath && oldPath !== filePath) {
        await MediaAPI.safeRemoveFromSupabase(oldPath, 'facilities replace');
      }
    }

    const payload = {
      title,
      description,
      image_url: imageUrl,
      file_path: filePath,
      sort_order: sortOrder,
      is_active: isActive
    };

    const { error } = editId
      ? await FacilitiesAPI.update(editId, payload)
      : await FacilitiesAPI.create(payload);

    if (error) {
      alert(`Có lỗi xảy ra: ${error.message}`);
      return;
    }

    resetFacilityForm();
    await loadFacilitiesAdmin();
    if (typeof onDataChangedCallback === 'function') onDataChangedCallback();
    alert(editId ? 'Đã cập nhật ảnh cơ sở vật chất!' : 'Đã thêm ảnh cơ sở vật chất mới!');
  } catch (err) {
    alert(`Lỗi tải ảnh hoặc lưu dữ liệu: ${err?.message || err}`);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalBtnHtml;
    }
  }
}

export function initFacilityManager({ onDataChanged } = {}) {
  onDataChangedCallback = onDataChanged || null;

  document.getElementById('facility-form')?.addEventListener('submit', handleFacilitySubmit);
  document.getElementById('cancel-edit-facility-btn')?.addEventListener('click', resetFacilityForm);

  document.getElementById('facilities-admin-list')?.addEventListener('click', (event) => {
    const editBtn = event.target.closest('[data-facility-edit]');
    if (editBtn) {
      startEditFacility(editBtn.dataset.facilityEdit);
      return;
    }

    const toggleBtn = event.target.closest('[data-facility-toggle]');
    if (toggleBtn) {
      toggleFacilityActive(toggleBtn.dataset.facilityToggle, toggleBtn.dataset.facilityNext === '1');
      return;
    }

    const deleteBtn = event.target.closest('[data-facility-delete]');
    if (deleteBtn) {
      deleteFacility(deleteBtn.dataset.facilityDelete);
    }
  });
}
