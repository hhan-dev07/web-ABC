// Sources: docs/02_REQUIREMENTS.md#FR-010; docs/architecture/admin-modules.md#1-danh-sách-module-dự-kiến-srcadmin; docs/database/schema.md#2-bảng-teachers
import { MediaAPI } from '../shared/api/media.api.js';
import { TeachersAPI } from '../shared/api/teachers.api.js';
import { parseTeacherHighlights } from '../shared/data/fallback-teachers.data.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';

const TEACHER_CAT_LABELS = {
  'chu-dep': { text: 'Luyện chữ đẹp & Tiểu học', badge: 'bg-amber-100 text-amber-800' },
  'van-hoa': { text: 'Văn hóa (Toán – Văn – Anh – Lý)', badge: 'bg-blue-100 text-blue-800' },
  'nang-khieu': { text: 'Tin học IC3 & Năng khiếu', badge: 'bg-emerald-100 text-emerald-800' }
};

let cachedTeachers = [];
let onDataChangedCallback = null;
let listenersBound = false;

export function resetTeacherForm() {
  document.getElementById('teacher-form')?.reset();
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };
  setVal('edit-teacher-id', '');
  setVal('edit-teacher-old-url', '');
  setVal('edit-teacher-old-path', '');
  setVal('teacher-sort', '1');
  const pinCheckbox = document.getElementById('teacher-is-pinned');
  if (pinCheckbox) pinCheckbox.checked = false;

  document.getElementById('teacher-edit-image-hint')?.classList.add('hidden');
  document.getElementById('teacher-compress-status')?.classList.add('hidden');

  const heading = document.getElementById('teacher-form-heading');
  const submitBtn = document.getElementById('submit-teacher-btn');
  if (heading) heading.innerHTML = '<i class="fa-solid fa-user-plus text-amber-500"></i> Thêm Giáo Viên Mới';
  if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu hồ sơ giáo viên';
  document.getElementById('cancel-edit-teacher-btn')?.classList.add('hidden');
}

function startEditTeacher(id) {
  const teacher = cachedTeachers.find((item) => String(item.id) === String(id));
  if (!teacher) return;

  const setVal = (elId, val) => {
    const el = document.getElementById(elId);
    if (el) el.value = val;
  };

  setVal('edit-teacher-id', String(teacher.id));
  setVal('edit-teacher-old-url', teacher.image_url || '');
  setVal('edit-teacher-old-path', teacher.file_path || '');
  setVal('teacher-category', teacher.category || 'chu-dep');
  setVal('teacher-sort', String(teacher.sort_order ?? 10));
  const pinCheckbox = document.getElementById('teacher-is-pinned');
  if (pinCheckbox) pinCheckbox.checked = Boolean(teacher.is_pinned);
  setVal('teacher-name', teacher.name || '');
  setVal('teacher-subject-label', teacher.subject_label || '');
  setVal('teacher-badge', teacher.badge || '');
  setVal('teacher-degree', teacher.degree || '');
  setVal('teacher-summary', teacher.summary || '');
  setVal('teacher-bio', teacher.bio || '');
  setVal('teacher-quote', teacher.quote || '');
  setVal('teacher-highlights', parseTeacherHighlights(teacher.highlights).join('\n'));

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

  if (teacher.file_path) {
    try {
      await MediaAPI.removeFromSupabase(teacher.file_path);
    } catch (storageErr) {
      console.warn('Không thể xóa ảnh Storage sau khi đã xóa giáo viên:', storageErr);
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
  const parsedSort = parseInt(document.getElementById('teacher-sort')?.value ?? '', 10);
  const sort_order = Number.isNaN(parsedSort) ? 10 : parsedSort;
  const name = (document.getElementById('teacher-name')?.value || '').trim();
  const subject_label = (document.getElementById('teacher-subject-label')?.value || '').trim();
  const badge = (document.getElementById('teacher-badge')?.value || '').trim();
  const degree = (document.getElementById('teacher-degree')?.value || '').trim();
  const summary = (document.getElementById('teacher-summary')?.value || '').trim();
  const bio = (document.getElementById('teacher-bio')?.value || '').trim();
  const quote = (document.getElementById('teacher-quote')?.value || '').trim();
  const highlights = parseTeacherHighlights(document.getElementById('teacher-highlights')?.value || '');
  const is_pinned = Boolean(document.getElementById('teacher-is-pinned')?.checked);
  const imageFile = document.getElementById('teacher-image')?.files?.[0] || null;

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu hồ sơ...';
  }

  let newlyUploadedPath = null;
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

    const basePayload = { category, sort_order, name, subject_label, badge, degree, summary, bio, image_url, file_path };
    const fullPayload = { ...basePayload, is_pinned, quote, highlights };
    let usedLegacyFallback = false;

    let { error } = editId ? await TeachersAPI.update(editId, fullPayload) : await TeachersAPI.create(fullPayload);
    if (error && /is_pinned|quote|highlights/i.test(error.message || '')) {
      usedLegacyFallback = true;
      ({ error } = editId ? await TeachersAPI.update(editId, basePayload) : await TeachersAPI.create(basePayload));
    }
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

    // DB write succeeded; safe to remove old Storage file now
    newlyUploadedPath = null;
    if (shouldDeleteOldPath && oldPath) {
      try {
        await MediaAPI.removeFromSupabase(oldPath);
      } catch (storageErr) {
        console.warn('Không thể xóa ảnh cũ trên Storage sau khi cập nhật:', storageErr);
      }
    }

    alert(
      usedLegacyFallback
        ? 'Đã lưu thông tin cơ bản của giáo viên. Lưu ý: DB chưa có cột is_pinned/quote/highlights — hãy chạy migration trong backend/schema.sql.'
        : (editId ? 'Cập nhật hồ sơ giáo viên thành công!' : 'Thêm giáo viên mới thành công!')
    );
    resetTeacherForm();
    if (onDataChangedCallback) onDataChangedCallback();
    await loadTeachersAdmin();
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
    }
  });
}
