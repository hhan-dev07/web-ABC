// Sources: docs/02_REQUIREMENTS.md#FR-010; docs/architecture/admin-modules.md#1-danh-sách-module-dự-kiến-srcadmin; docs/database/schema.md#2-bảng-teachers
import { MediaAPI } from '../shared/api/media.api.js';
import { TeachersAPI } from '../shared/api/teachers.api.js';
import { parseTeacherHighlights } from '../shared/data/fallback-teachers.data.js';
import { escapeAttr, escapeHtml, getTrimmedValue, parseIntInput, setInputValue } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';

const TEACHER_CAT_LABELS = {
  'chu-dep': { text: 'Luyện chữ đẹp & Tiểu học', badge: 'bg-amber-100 text-amber-800' },
  'van-hoa': { text: 'Văn hóa (Toán – Văn – Anh – Lý)', badge: 'bg-blue-100 text-blue-800' },
  'nang-khieu': { text: 'Tin học IC3 & Năng khiếu', badge: 'bg-emerald-100 text-emerald-800' },
  'tro-giang': { text: 'Trợ giảng', badge: 'bg-purple-100 text-purple-800' }
};

let cachedTeachers = [];
let currentTeacherGallery = [];
let pendingTeacherGalleryFiles = [];
let removedGalleryPaths = [];
let onDataChangedCallback = null;
let listenersBound = false;

function clearPendingGalleryFiles() {
  for (const item of pendingTeacherGalleryFiles) {
    if (item?.objectUrl) URL.revokeObjectURL(item.objectUrl);
  }
  pendingTeacherGalleryFiles = [];
}

function normalizeTeacherGallery(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === 'string' && item.trim()) {
        return { url: item.trim(), path: '', caption: '' };
      }
      if (item && typeof item === 'object' && item.url) {
        return {
          url: String(item.url).trim(),
          path: String(item.path || '').trim(),
          caption: String(item.caption || '').trim()
        };
      }
      return null;
    })
    .filter((item) => item && isSafeUrl(item.url));
}

function renderTeacherGalleryPreview() {
  const previewEl = document.getElementById('teacher-gallery-preview');
  const statusEl = document.getElementById('teacher-gallery-status');
  if (!previewEl) return;

  const totalCount = currentTeacherGallery.length + pendingTeacherGalleryFiles.length;
  if (totalCount === 0) {
    previewEl.innerHTML = '';
    previewEl.classList.add('hidden');
    if (statusEl) {
      statusEl.textContent = '';
      statusEl.classList.add('hidden');
    }
    return;
  }

  if (statusEl) {
    statusEl.textContent = `Đã chọn ${totalCount} ảnh lớp học (bấm nút × trên từng ảnh để xóa nếu chọn nhầm).`;
    statusEl.classList.remove('hidden');
  }

  const savedHtml = currentTeacherGallery.map(
    (item, idx) => `
      <div class="relative aspect-[4/3] rounded-xl overflow-hidden border border-amber-200 bg-white group">
        <img src="${escapeAttr(item.url)}" alt="Khoảnh khắc lớp học ${idx + 1}" class="w-full h-full object-cover" />
        <button type="button" data-remove-gallery-type="saved" data-remove-gallery-idx="${idx}" title="Xóa ảnh này"
          class="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-600/95 hover:bg-red-700 text-white text-[11px] flex items-center justify-center shadow cursor-pointer">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    `
  );

  const pendingHtml = pendingTeacherGalleryFiles.map(
    (item, idx) => `
      <div class="relative aspect-[4/3] rounded-xl overflow-hidden border-2 border-emerald-400 bg-white group">
        <img src="${escapeAttr(item.objectUrl)}" alt="Ảnh mới chọn ${idx + 1}" class="w-full h-full object-cover" />
        <span class="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-emerald-600/90 text-white text-[9px] font-bold">Mới</span>
        <button type="button" data-remove-gallery-type="pending" data-remove-gallery-idx="${idx}" title="Xóa ảnh mới chọn này"
          class="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-600/95 hover:bg-red-700 text-white text-[11px] flex items-center justify-center shadow cursor-pointer">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    `
  );

  previewEl.classList.remove('hidden');
  previewEl.innerHTML = [...savedHtml, ...pendingHtml].join('');
}

export function resetTeacherForm() {
  document.getElementById('teacher-form')?.reset();
  setInputValue('edit-teacher-id', '');
  setInputValue('edit-teacher-old-url', '');
  setInputValue('edit-teacher-old-path', '');
  setInputValue('teacher-sort', '1');
  const pinCheckbox = document.getElementById('teacher-is-pinned');
  if (pinCheckbox) pinCheckbox.checked = false;

  currentTeacherGallery = [];
  clearPendingGalleryFiles();
  removedGalleryPaths = [];
  renderTeacherGalleryPreview();

  document.getElementById('teacher-edit-image-hint')?.classList.add('hidden');
  document.getElementById('teacher-compress-status')?.classList.add('hidden');
  document.getElementById('teacher-gallery-status')?.classList.add('hidden');

  const heading = document.getElementById('teacher-form-heading');
  const submitBtn = document.getElementById('submit-teacher-btn');
  if (heading) heading.innerHTML = '<i class="fa-solid fa-user-plus text-amber-500"></i> Thêm Giáo Viên Mới';
  if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu hồ sơ giáo viên';
  document.getElementById('cancel-edit-teacher-btn')?.classList.add('hidden');
}

function startEditTeacher(id) {
  const teacher = cachedTeachers.find((item) => String(item.id) === String(id));
  if (!teacher) return;

  setInputValue('edit-teacher-id', String(teacher.id));
  setInputValue('edit-teacher-old-url', teacher.image_url || '');
  setInputValue('edit-teacher-old-path', teacher.file_path || '');
  setInputValue('teacher-category', teacher.category || 'chu-dep');
  setInputValue('teacher-sort', String(teacher.sort_order ?? 10));
  const pinCheckbox = document.getElementById('teacher-is-pinned');
  if (pinCheckbox) pinCheckbox.checked = Boolean(teacher.is_pinned);
  setInputValue('teacher-name', teacher.name || '');
  setInputValue('teacher-subject-label', teacher.subject_label || '');
  setInputValue('teacher-badge', teacher.badge || '');
  setInputValue('teacher-degree', teacher.degree || '');
  setInputValue('teacher-summary', teacher.summary || '');
  setInputValue('teacher-bio', teacher.bio || '');
  setInputValue('teacher-quote', teacher.quote || '');
  setInputValue('teacher-highlights', parseTeacherHighlights(teacher.highlights).join('\n'));
  currentTeacherGallery = normalizeTeacherGallery(teacher.gallery_images);
  clearPendingGalleryFiles();
  removedGalleryPaths = [];
  renderTeacherGalleryPreview();

  const hint = document.getElementById('teacher-edit-image-hint');
  if (hint) {
    hint.textContent = teacher.image_url
      ? 'Đang giữ ảnh chân dung hiện tại. Chỉ chọn tệp mới nếu muốn đổi ảnh.'
      : 'Chưa có ảnh chân dung. Bạn có thể chọn tệp ảnh để tải lên.';
    hint.classList.remove('hidden');
  }

  const heading = document.getElementById('teacher-form-heading');
  const submitBtn = document.getElementById('submit-teacher-btn');
  if (heading) heading.innerHTML = '<i class="fa-solid fa-user-pen text-amber-500"></i> Sửa Hồ Sơ Giáo Viên';
  if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Cập nhật hồ sơ giáo viên';
  document.getElementById('cancel-edit-teacher-btn')?.classList.remove('hidden');
  document.getElementById('panel-teachers')?.scrollIntoView({ behavior: 'smooth' });
}

async function deleteTeacher(id) {
  const teacher = cachedTeachers.find((item) => String(item.id) === String(id));
  if (!teacher) return;
  if (!confirm('Bạn có chắc chắn muốn xóa hồ sơ giáo viên này?')) return;

  const { error } = await TeachersAPI.delete(teacher.id);
  if (error) {
    alert('Lỗi khi xóa giáo viên: ' + error.message);
    return;
  }

  await MediaAPI.safeRemoveFromSupabase(teacher.file_path, 'xóa giáo viên');
  for (const g of normalizeTeacherGallery(teacher.gallery_images)) {
    if (g.path) {
      await MediaAPI.safeRemoveFromSupabase(g.path, 'xóa ảnh khoảnh khắc giáo viên');
    }
  }

  const editingId = document.getElementById('edit-teacher-id')?.value || '';
  if (String(editingId) === String(teacher.id)) {
    resetTeacherForm();
  }
  if (onDataChangedCallback) onDataChangedCallback();
  await loadTeachersAdmin();
}

export async function loadTeachersAdmin() {
  const listEl = document.getElementById('teachers-admin-list');
  if (!listEl) return;

  const filterCat = document.getElementById('filter-teacher-cat')?.value || 'all';
  const { data, error } = await TeachersAPI.getAll(filterCat);

  if (error) {
    listEl.innerHTML = `<p class="text-sm text-red-500">Lỗi tải danh sách giáo viên: ${escapeHtml(error.message)}</p>`;
    return;
  }

  cachedTeachers = Array.isArray(data) ? data : [];
  if (cachedTeachers.length === 0) {
    listEl.innerHTML = '<p class="text-sm text-slate-400 text-center py-8">Chưa có giáo viên nào được thêm trên hệ thống.</p>';
    return;
  }

  listEl.innerHTML = cachedTeachers.map((teacher) => {
    const cat = TEACHER_CAT_LABELS[teacher.category] || { text: teacher.category || 'Khác', badge: 'bg-slate-100 text-slate-700' };
    const safeId = escapeAttr(teacher.id);
    const hasSafeImg = teacher.image_url && isSafeUrl(teacher.image_url);

    return `
      <div class="p-4 rounded-xl border border-slate-200 hover:border-amber-300 transition flex gap-3.5 items-start">
        ${hasSafeImg
          ? `<img src="${escapeAttr(teacher.image_url)}" alt="${escapeAttr(teacher.name || 'Giáo viên')}" class="w-16 h-20 object-cover object-top rounded-lg shrink-0 bg-amber-50 border border-amber-100" data-fallback-hide="true" />`
          : '<div class="w-16 h-20 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center shrink-0"><i class="fa-solid fa-user-tie text-2xl"></i></div>'
        }
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap mb-1">
            ${teacher.is_pinned ? '<span class="text-xs font-semibold px-2 py-0.5 rounded-md bg-orange-100 text-orange-800"><i class="fa-solid fa-thumbtack mr-1"></i>Ghim</span>' : ''}
            <span class="text-xs font-semibold px-2 py-0.5 rounded-md ${cat.badge}">${escapeHtml(cat.text)}</span>
            <span class="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">${escapeHtml(teacher.badge)}</span>
            <span class="text-xs text-slate-400">Thứ tự: #${escapeHtml(teacher.sort_order ?? 10)}</span>
          </div>
          <h3 class="font-bold text-slate-800 text-sm">${escapeHtml(teacher.name)}</h3>
          <p class="text-xs font-medium text-amber-700 mt-0.5">${escapeHtml(teacher.subject_label)} • ${escapeHtml(teacher.degree)}</p>
          <p class="text-xs text-slate-500 line-clamp-2 mt-1">${escapeHtml(teacher.summary)}</p>
          <div class="flex flex-wrap items-center gap-2 mt-2">
            <a href="teacher.html?id=${encodeURIComponent(`gv-db-${teacher.id}`)}" target="_blank" rel="noopener noreferrer"
              class="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200/80 transition">
              <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i> Xem trang Profile riêng
            </a>
            <button type="button" data-teacher-action="copy-link" data-teacher-id="${safeId}"
              class="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer">
              <i class="fa-regular fa-copy text-[10px]"></i> Copy link
            </button>
          </div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-teacher-action="edit" data-teacher-id="${safeId}" title="Sửa hồ sơ giáo viên"
            class="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button type="button" data-teacher-action="delete" data-teacher-id="${safeId}" title="Xóa giáo viên"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function handleTeacherFormSubmit(event) {
  event.preventDefault();
  const btn = document.getElementById('submit-teacher-btn');
  const statusEl = document.getElementById('teacher-compress-status');

  const editId = document.getElementById('edit-teacher-id')?.value || '';
  const oldUrl = document.getElementById('edit-teacher-old-url')?.value || null;
  const oldPath = document.getElementById('edit-teacher-old-path')?.value || null;

  const category = document.getElementById('teacher-category')?.value || 'chu-dep';
  const sort_order = parseIntInput('teacher-sort', 10);
  const name = getTrimmedValue('teacher-name');
  const subject_label = getTrimmedValue('teacher-subject-label');
  const badge = getTrimmedValue('teacher-badge');
  const degree = getTrimmedValue('teacher-degree');
  const summary = getTrimmedValue('teacher-summary');
  const bio = getTrimmedValue('teacher-bio');
  const quote = getTrimmedValue('teacher-quote');
  const highlights = parseTeacherHighlights(document.getElementById('teacher-highlights')?.value || '');
  const is_pinned = Boolean(document.getElementById('teacher-is-pinned')?.checked);
  const imageFile = document.getElementById('teacher-image')?.files?.[0] || null;
  const galleryFiles = pendingTeacherGalleryFiles.map((item) => item.file);
  const galleryStatusEl = document.getElementById('teacher-gallery-status');

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu hồ sơ...';
  }

  let newlyUploadedPath = null;
  const newlyUploadedGalleryPaths = [];
  let shouldDeleteOldPath = false;

  try {
    let image_url = oldUrl;
    let file_path = oldPath;

    if (imageFile) {
      const uploaded = await MediaAPI.uploadImageToSupabase(imageFile, 'teachers', 900, 0.85);
      newlyUploadedPath = uploaded.filePath;
      if (statusEl) {
        statusEl.textContent = `Đã nén ảnh chân dung: ${uploaded.originalKB} KB → ${uploaded.compressedKB} KB (WebP)`;
        statusEl.classList.remove('hidden');
      }
      image_url = uploaded.publicUrl;
      file_path = uploaded.filePath;
      shouldDeleteOldPath = Boolean(oldPath && oldPath !== uploaded.filePath);
    }

    const finalGallery = [...currentTeacherGallery];
    if (galleryFiles.length > 0) {
      for (let i = 0; i < galleryFiles.length; i++) {
        if (galleryStatusEl) {
          galleryStatusEl.textContent = `Đang nén & tải ảnh khoảnh khắc (${i + 1}/${galleryFiles.length})...`;
          galleryStatusEl.classList.remove('hidden');
        }
        const uploaded = await MediaAPI.uploadImageToSupabase(galleryFiles[i], 'teachers/gallery', 1200, 0.82);
        newlyUploadedGalleryPaths.push(uploaded.filePath);
        finalGallery.push({ url: uploaded.publicUrl, path: uploaded.filePath, caption: '' });
      }
      if (galleryStatusEl) {
        galleryStatusEl.textContent = `Đã tải xong ${galleryFiles.length} ảnh khoảnh khắc lớp học!`;
      }
    }

    const basePayload = { category, sort_order, name, subject_label, badge, degree, summary, bio, image_url, file_path };
    const fullPayload = { ...basePayload, is_pinned, quote, highlights, gallery_images: finalGallery };
    let usedLegacyFallback = false;

    let { error } = editId ? await TeachersAPI.update(editId, fullPayload) : await TeachersAPI.create(fullPayload);
    if (error && /is_pinned|quote|highlights|gallery_images/i.test(error.message || '')) {
      usedLegacyFallback = true;
      ({ error } = editId ? await TeachersAPI.update(editId, basePayload) : await TeachersAPI.create(basePayload));
    }
    if (error) {
      await MediaAPI.safeRemoveFromSupabase(newlyUploadedPath, 'dọn ảnh mồ côi');
      for (const p of newlyUploadedGalleryPaths) {
        await MediaAPI.safeRemoveFromSupabase(p, 'dọn ảnh khoảnh khắc mồ côi');
      }
      newlyUploadedPath = null;
      newlyUploadedGalleryPaths.length = 0;
      throw error;
    }

    // DB write succeeded; safe to remove old Storage files now
    newlyUploadedPath = null;
    newlyUploadedGalleryPaths.length = 0;
    if (shouldDeleteOldPath && oldPath) {
      await MediaAPI.safeRemoveFromSupabase(oldPath, 'xóa ảnh cũ sau cập nhật');
    }
    for (const removedPath of removedGalleryPaths) {
      await MediaAPI.safeRemoveFromSupabase(removedPath, 'xóa ảnh khoảnh khắc đã gỡ');
    }
    removedGalleryPaths = [];

    alert(
      usedLegacyFallback
        ? 'Đã lưu thông tin cơ bản của giáo viên. Lưu ý: DB chưa có cột is_pinned/quote/highlights/gallery_images — hãy chạy migration trong backend/schema.sql.'
        : (editId ? 'Cập nhật hồ sơ giáo viên thành công!' : 'Thêm giáo viên mới thành công!')
    );
    resetTeacherForm();
    if (onDataChangedCallback) onDataChangedCallback();
    await loadTeachersAdmin();
  } catch (err) {
    await MediaAPI.safeRemoveFromSupabase(newlyUploadedPath, 'dọn ảnh mồ côi');
    for (const p of newlyUploadedGalleryPaths) {
      await MediaAPI.safeRemoveFromSupabase(p, 'dọn ảnh khoảnh khắc mồ côi');
    }
    alert('Có lỗi xảy ra: ' + (err?.message || err));
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = (document.getElementById('edit-teacher-id')?.value || '')
        ? '<i class="fa-solid fa-check"></i> Cập nhật hồ sơ giáo viên'
        : '<i class="fa-solid fa-floppy-disk"></i> Lưu hồ sơ giáo viên';
    }
  }
}

export function initTeacherManager({ onDataChanged } = {}) {
  onDataChangedCallback = typeof onDataChanged === 'function' ? onDataChanged : null;
  if (listenersBound) return;
  listenersBound = true;

  document.getElementById('teacher-form')?.addEventListener('submit', handleTeacherFormSubmit);
  document.getElementById('cancel-edit-teacher-btn')?.addEventListener('click', resetTeacherForm);
  document.getElementById('filter-teacher-cat')?.addEventListener('change', loadTeachersAdmin);

  document.getElementById('teacher-gallery-files')?.addEventListener('change', (event) => {
    const input = event.target;
    const files = Array.from(input?.files || []).filter((f) => f && f.type.startsWith('image/'));
    if (files.length === 0) return;
    for (const file of files) {
      pendingTeacherGalleryFiles.push({
        file,
        objectUrl: URL.createObjectURL(file)
      });
    }
    input.value = '';
    renderTeacherGalleryPreview();
  });

  document.getElementById('teacher-gallery-preview')?.addEventListener('click', (event) => {
    const removeBtn = event.target.closest('button[data-remove-gallery-idx]');
    if (!removeBtn) return;
    const type = removeBtn.dataset.removeGalleryType || 'saved';
    const idx = Number.parseInt(removeBtn.dataset.removeGalleryIdx || '-1', 10);
    if (idx < 0) return;

    if (type === 'pending') {
      if (idx >= pendingTeacherGalleryFiles.length) return;
      const [removed] = pendingTeacherGalleryFiles.splice(idx, 1);
      if (removed?.objectUrl) URL.revokeObjectURL(removed.objectUrl);
    } else {
      if (idx >= currentTeacherGallery.length) return;
      const [removed] = currentTeacherGallery.splice(idx, 1);
      if (removed?.path) removedGalleryPaths.push(removed.path);
    }
    renderTeacherGalleryPreview();
  });

  document.getElementById('teachers-admin-list')?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-teacher-action]');
    if (!btn) return;
    const action = btn.dataset.teacherAction;
    const teacherId = btn.dataset.teacherId;
    if (!teacherId) return;

    if (action === 'edit') {
      startEditTeacher(teacherId);
    } else if (action === 'delete') {
      deleteTeacher(teacherId);
    } else if (action === 'copy-link') {
      const profileUrl = new URL(`teacher.html?id=${encodeURIComponent(`gv-db-${teacherId}`)}`, window.location.href).href;
      navigator.clipboard?.writeText(profileUrl).then(() => {
        const orig = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-check text-emerald-600 text-[10px]"></i> Đã copy';
        setTimeout(() => { btn.innerHTML = orig; }, 1800);
      }).catch(() => {
        window.prompt('Sao chép đường dẫn Profile giáo viên:', profileUrl);
      });
    }
  });
}
