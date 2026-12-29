// Sources: docs/02_REQUIREMENTS.md#FR-015; docs/architecture/admin-modules.md#1-danh-sách-module-dự-kiến-srcadmin; docs/database/schema.md#8-bảng-announcements
import { AnnouncementsAPI } from '../shared/api/announcements.api.js';
import { MediaAPI } from '../shared/api/media.api.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';

let cachedAnnouncements = [];
let onDataChangedCallback = null;
let listenersBound = false;

function toggleSchemaBanner(show, message = '') {
  const banner = document.getElementById('announcements-schema-banner');
  if (!banner) return;
  if (show) {
    if (message) banner.textContent = message;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

export function resetAnnouncementForm() {
  document.getElementById('announcement-form')?.reset();
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };
  setVal('edit-announcement-id', '');
  setVal('edit-announcement-old-url', '');
  setVal('edit-announcement-old-path', '');
  setVal('announcement-badge', 'Sắp diễn ra');
  setVal('announcement-sort', '1');
  setVal('announcement-cta-label', 'Đăng ký tham gia ngay');
  setVal('announcement-cta-link', '#dang-ky-form');

  const activeCheckbox = document.getElementById('announcement-is-active');
  if (activeCheckbox) activeCheckbox.checked = true;

  document.getElementById('announcement-edit-image-hint')?.classList.add('hidden');
  document.getElementById('announcement-compress-status')?.classList.add('hidden');

  const heading = document.getElementById('announcement-form-heading');
  const submitBtn = document.getElementById('submit-announcement-btn');
  if (heading) heading.innerHTML = '<i class="fa-solid fa-bullhorn text-amber-500"></i> Thêm Thông Báo Sự Kiện';
  if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu thông báo sự kiện';
  document.getElementById('cancel-edit-announcement-btn')?.classList.add('hidden');
}

function startEditAnnouncement(id) {
  const item = cachedAnnouncements.find((row) => String(row.id) === String(id));
  if (!item) return;

  const setVal = (elId, val) => {
    const el = document.getElementById(elId);
    if (el) el.value = val;
  };

  setVal('edit-announcement-id', String(item.id));
  setVal('edit-announcement-old-url', item.image_url || '');
  setVal('edit-announcement-old-path', item.file_path || '');
  setVal('announcement-badge', item.badge || 'Sắp diễn ra');
  setVal('announcement-sort', String(item.sort_order ?? 1));
  setVal('announcement-title', item.title || '');
  setVal('announcement-event-time', item.event_time || '');
  setVal('announcement-summary', item.summary || '');
  setVal('announcement-content', item.content || '');
  setVal('announcement-cta-label', item.cta_label || 'Đăng ký tham gia ngay');
  setVal('announcement-cta-link', item.cta_link || '#dang-ky-form');

  const activeCheckbox = document.getElementById('announcement-is-active');
  if (activeCheckbox) activeCheckbox.checked = Boolean(item.is_active);

  const hint = document.getElementById('announcement-edit-image-hint');
  if (hint) {
    hint.textContent = item.image_url
      ? 'Đang giữ ảnh banner hiện tại. Chỉ chọn tệp mới nếu muốn đổi ảnh.'
      : 'Chưa có ảnh banner. Bạn có thể chọn tệp ảnh để tải lên.';
    hint.classList.remove('hidden');
  }

  const heading = document.getElementById('announcement-form-heading');
  const submitBtn = document.getElementById('submit-announcement-btn');
  if (heading) heading.innerHTML = '<i class="fa-solid fa-pen-to-square text-amber-500"></i> Sửa Thông Báo Sự Kiện';
  if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Cập nhật thông báo';
  document.getElementById('cancel-edit-announcement-btn')?.classList.remove('hidden');
  document.getElementById('panel-announcements')?.scrollIntoView({ behavior: 'smooth' });
}

async function deleteAnnouncement(id) {
  const item = cachedAnnouncements.find((row) => String(row.id) === String(id));
  if (!item) return;
  if (!confirm('Bạn có chắc chắn muốn xóa thông báo sự kiện này?')) return;

  const { error } = await AnnouncementsAPI.delete(item.id);
  if (error) {
    alert('Lỗi khi xóa thông báo: ' + error.message);
    return;
  }

  if (item.file_path) {
    try {
      await MediaAPI.removeFromSupabase(item.file_path);
    } catch (storageErr) {
      console.warn('Không thể xóa ảnh Storage sau khi đã xóa thông báo:', storageErr);
    }
  }

  const editingId = document.getElementById('edit-announcement-id')?.value || '';
  if (String(editingId) === String(item.id)) {
    resetAnnouncementForm();
  }
  if (onDataChangedCallback) onDataChangedCallback();
  await loadAnnouncementsAdmin();
}

export async function loadAnnouncementsAdmin() {
  const listEl = document.getElementById('announcements-admin-list');
  if (!listEl) return;

  const { data, error } = await AnnouncementsAPI.getAll(false);
  if (error) {
    const looksMissingTable = /announcements|does not exist|schema cache/i.test(error.message || '');
    toggleSchemaBanner(
      looksMissingTable,
      'Cơ sở dữ liệu chưa có bảng announcements. Hãy chạy migration trong backend/schema.sql để bật quản lý thông báo sự kiện.'
    );
    listEl.innerHTML = `<p class="text-sm text-red-500">Lỗi tải danh sách thông báo: ${escapeHtml(error.message)}</p>`;
    return;
  }

  toggleSchemaBanner(false);
  cachedAnnouncements = Array.isArray(data) ? data : [];

  if (cachedAnnouncements.length === 0) {
    listEl.innerHTML = '<p class="text-sm text-slate-400 text-center py-8">Chưa có thông báo sự kiện nào.</p>';
    return;
  }

  listEl.innerHTML = cachedAnnouncements.map((item) => {
    const safeId = escapeAttr(item.id);
    const hasSafeImg = item.image_url && isSafeUrl(item.image_url);
    const activeBadge = item.is_active
      ? '<span class="text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">Đang bật</span>'
      : '<span class="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">Đang ẩn</span>';

    return `
      <div class="p-4 rounded-xl border border-slate-200 hover:border-amber-300 transition flex gap-3.5 items-start">
        ${hasSafeImg
          ? `<img src="${escapeAttr(item.image_url)}" alt="${escapeAttr(item.title || 'Thông báo')}" class="w-16 h-16 object-cover rounded-lg shrink-0 bg-amber-50 border border-amber-100" data-fallback-hide="true" />`
          : '<div class="w-16 h-16 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center shrink-0"><i class="fa-solid fa-bullhorn text-xl"></i></div>'
        }
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap mb-1">
            ${activeBadge}
            <span class="text-xs font-semibold px-2 py-0.5 rounded-md bg-red-50 text-red-700">${escapeHtml(item.badge || 'Sắp diễn ra')}</span>
            <span class="text-xs text-slate-400">Thứ tự: #${escapeHtml(item.sort_order ?? 1)}</span>
          </div>
          <h3 class="font-bold text-slate-800 text-sm">${escapeHtml(item.title)}</h3>
          ${item.event_time ? `<p class="text-xs font-medium text-amber-700 mt-0.5"><i class="fa-regular fa-calendar mr-1"></i>${escapeHtml(item.event_time)}</p>` : ''}
          <p class="text-xs text-slate-500 line-clamp-2 mt-1">${escapeHtml(item.summary)}</p>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-announcement-action="edit" data-announcement-id="${safeId}" title="Sửa thông báo"
            class="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button type="button" data-announcement-action="delete" data-announcement-id="${safeId}" title="Xóa thông báo"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function handleAnnouncementFormSubmit(event) {
  event.preventDefault();
  const btn = document.getElementById('submit-announcement-btn');
  const statusEl = document.getElementById('announcement-compress-status');

  const editId = document.getElementById('edit-announcement-id')?.value || '';
  const oldUrl = document.getElementById('edit-announcement-old-url')?.value || null;
  const oldPath = document.getElementById('edit-announcement-old-path')?.value || null;

  const badge = (document.getElementById('announcement-badge')?.value || '').trim() || 'Sắp diễn ra';
  const parsedSort = parseInt(document.getElementById('announcement-sort')?.value ?? '', 10);
  const sort_order = Number.isNaN(parsedSort) ? 1 : parsedSort;
  const is_active = Boolean(document.getElementById('announcement-is-active')?.checked);
  const title = (document.getElementById('announcement-title')?.value || '').trim();
  const event_time = (document.getElementById('announcement-event-time')?.value || '').trim();
  const summary = (document.getElementById('announcement-summary')?.value || '').trim();
  const content = (document.getElementById('announcement-content')?.value || '').trim();
  const cta_label = (document.getElementById('announcement-cta-label')?.value || '').trim() || 'Đăng ký tham gia ngay';
  const cta_link = (document.getElementById('announcement-cta-link')?.value || '').trim() || '#dang-ky-form';
  const imageFile = document.getElementById('announcement-image')?.files?.[0] || null;

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...';
  }

  let newlyUploadedPath = null;
  let shouldDeleteOldPath = false;

  try {
    let image_url = oldUrl;
    let file_path = oldPath;

    if (imageFile) {
      const uploaded = await MediaAPI.uploadImageToSupabase(imageFile, 'announcements', 1200, 0.82);
      newlyUploadedPath = uploaded.filePath;
      if (statusEl) {
        statusEl.textContent = `Đã nén ảnh banner: ${uploaded.originalKB} KB → ${uploaded.compressedKB} KB (WebP)`;
        statusEl.classList.remove('hidden');
      }
      image_url = uploaded.publicUrl;
      file_path = uploaded.filePath;
      shouldDeleteOldPath = Boolean(oldPath && oldPath !== uploaded.filePath);
    }

    const payload = {
      badge,
      sort_order,
      is_active,
      title,
      event_time,
      summary,
      content,
      cta_label,
      cta_link,
      image_url,
      file_path
    };

    const { error } = editId
      ? await AnnouncementsAPI.update(editId, payload)
      : await AnnouncementsAPI.create(payload);

    if (error) {
      if (newlyUploadedPath) {
        try {
          await MediaAPI.removeFromSupabase(newlyUploadedPath);
        } catch (cleanupErr) {
          console.warn('Không thể dọn ảnh mồ côi trên Storage:', cleanupErr);
        }
        newlyUploadedPath = null;
      }
      throw error;
    }

    newlyUploadedPath = null;
    if (shouldDeleteOldPath && oldPath) {
      try {
        await MediaAPI.removeFromSupabase(oldPath);
      } catch (storageErr) {
        console.warn('Không thể xóa ảnh cũ trên Storage sau khi cập nhật:', storageErr);
      }
    }

    alert(editId ? 'Cập nhật thông báo sự kiện thành công!' : 'Đã thêm thông báo sự kiện mới!');
    resetAnnouncementForm();
    if (onDataChangedCallback) onDataChangedCallback();
    await loadAnnouncementsAdmin();
  } catch (err) {
    if (newlyUploadedPath) {
      try {
        await MediaAPI.removeFromSupabase(newlyUploadedPath);
      } catch (cleanupErr) {
        console.warn('Không thể dọn ảnh mồ côi trên Storage:', cleanupErr);
      }
    }
    alert('Có lỗi xảy ra: ' + (err?.message || err));
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = (document.getElementById('edit-announcement-id')?.value || '')
        ? '<i class="fa-solid fa-check"></i> Cập nhật thông báo'
        : '<i class="fa-solid fa-floppy-disk"></i> Lưu thông báo sự kiện';
    }
  }
}

export function initAnnouncementManager({ onDataChanged } = {}) {
  onDataChangedCallback = typeof onDataChanged === 'function' ? onDataChanged : null;
  if (listenersBound) return;
  listenersBound = true;

  document.getElementById('announcement-form')?.addEventListener('submit', handleAnnouncementFormSubmit);
  document.getElementById('cancel-edit-announcement-btn')?.addEventListener('click', resetAnnouncementForm);

  document.getElementById('announcements-admin-list')?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-announcement-action]');
    if (!btn) return;
    const action = btn.dataset.announcementAction;
    const id = btn.dataset.announcementId;
    if (!id) return;

    if (action === 'edit') {
      startEditAnnouncement(id);
    } else if (action === 'delete') {
      deleteAnnouncement(id);
    }
  });
}
