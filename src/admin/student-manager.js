// Sources: docs/02_REQUIREMENTS.md#FR-014; docs/architecture/admin-modules.md#1-danh-sách-module-dự-kiến-srcadmin; docs/database/schema.md#7-bảng-top_students
import { MediaAPI } from '../shared/api/media.api.js';
import { StudentsAPI } from '../shared/api/students.api.js';
import { topStudentLevelMeta } from '../shared/data/fallback-students.data.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';

let cachedStudents = [];
let onDataChangedCallback = null;
let listenersBound = false;

function toggleSchemaBanner(show, message = '') {
  const banner = document.getElementById('students-schema-banner');
  if (!banner) return;
  if (show) {
    if (message) banner.textContent = message;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

export function resetStudentForm() {
  document.getElementById('student-form')?.reset();
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };
  setVal('edit-student-id', '');
  setVal('edit-student-old-url', '');
  setVal('edit-student-old-path', '');
  setVal('student-sort', '10');

  document.getElementById('student-edit-image-hint')?.classList.add('hidden');
  document.getElementById('student-compress-status')?.classList.add('hidden');

  const heading = document.getElementById('student-form-heading');
  const submitBtn = document.getElementById('submit-student-btn');
  if (heading) heading.innerHTML = '<i class="fa-solid fa-trophy text-amber-500"></i> Thêm Học Sinh Thành Tích Cao';
  if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu học sinh Bảng vàng';
  document.getElementById('cancel-edit-student-btn')?.classList.add('hidden');
}

function startEditStudent(id) {
  const student = cachedStudents.find((item) => String(item.id) === String(id));
  if (!student) return;

  const setVal = (elId, val) => {
    const el = document.getElementById(elId);
    if (el) el.value = val;
  };

  setVal('edit-student-id', String(student.id));
  setVal('edit-student-old-url', student.image_url || '');
  setVal('edit-student-old-path', student.file_path || '');
  setVal('student-level', student.level || 'tieu-hoc');
  setVal('student-sort', String(student.sort_order ?? 10));
  setVal('student-name', student.name || '');
  setVal('student-school', student.school || '');
  setVal('student-score', student.score || '');
  setVal('student-score-label', student.score_label || '');
  setVal('student-achievement', student.achievement || '');

  const hint = document.getElementById('student-edit-image-hint');
  if (hint) {
    hint.textContent = student.image_url
      ? 'Đang giữ ảnh học sinh hiện tại. Chỉ chọn tệp mới nếu muốn thay ảnh.'
      : 'Chưa có ảnh học sinh. Bạn có thể chọn tệp ảnh để tải lên.';
    hint.classList.remove('hidden');
  }

  const heading = document.getElementById('student-form-heading');
  const submitBtn = document.getElementById('submit-student-btn');
  if (heading) heading.innerHTML = '<i class="fa-solid fa-pen-to-square text-amber-500"></i> Sửa Học Sinh Bảng Vàng';
  if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Cập nhật học sinh Bảng vàng';
  document.getElementById('cancel-edit-student-btn')?.classList.remove('hidden');
  document.getElementById('panel-students')?.scrollIntoView({ behavior: 'smooth' });
}

async function deleteStudent(id) {
  const student = cachedStudents.find((item) => String(item.id) === String(id));
  if (!student) return;
  if (!confirm('Bạn có chắc chắn muốn xóa học sinh này khỏi Bảng vàng?')) return;

  const { error } = await StudentsAPI.delete(student.id);
  if (error) {
    alert('Lỗi khi xóa học sinh: ' + error.message);
    return;
  }

  if (student.file_path) {
    try {
      await MediaAPI.removeFromSupabase(student.file_path);
    } catch (storageErr) {
      console.warn('Không thể xóa ảnh Storage sau khi đã xóa học sinh:', storageErr);
    }
  }

  const editingId = document.getElementById('edit-student-id')?.value || '';
  if (String(editingId) === String(student.id)) {
    resetStudentForm();
  }
  if (onDataChangedCallback) onDataChangedCallback();
  await loadStudentsAdmin();
}

export async function loadStudentsAdmin() {
  const listEl = document.getElementById('students-admin-list');
  if (!listEl) return;

  const filterLevel = document.getElementById('filter-student-level')?.value || 'all';
  const { data, error } = await StudentsAPI.getAll(filterLevel);

  if (error) {
    const looksMissingTable = /top_students|does not exist|schema cache/i.test(error.message || '');
    toggleSchemaBanner(
      looksMissingTable,
      'Cơ sở dữ liệu chưa có bảng top_students. Hãy chạy migration trong backend/schema.sql để bật quản lý Bảng Vàng học sinh.'
    );
    listEl.innerHTML = `<p class="text-sm text-red-500">Lỗi tải danh sách học sinh: ${escapeHtml(error.message)}</p>`;
    return;
  }

  toggleSchemaBanner(false);
  cachedStudents = Array.isArray(data) ? data : [];

  if (cachedStudents.length === 0) {
    listEl.innerHTML = '<p class="text-sm text-slate-400 text-center py-8">Chưa có học sinh nào trong Bảng vàng.</p>';
    return;
  }

  listEl.innerHTML = cachedStudents.map((student) => {
    const meta = topStudentLevelMeta[student.level] || { label: student.level || 'Khác', badge: 'bg-slate-100 text-slate-700' };
    const safeId = escapeAttr(student.id);
    const hasSafeImg = student.image_url && isSafeUrl(student.image_url);

    return `
      <div class="p-4 rounded-xl border border-slate-200 hover:border-amber-300 transition flex gap-3.5 items-start">
        ${hasSafeImg
          ? `<img src="${escapeAttr(student.image_url)}" alt="${escapeAttr(student.name || 'Học sinh')}" class="w-16 h-16 object-cover object-top rounded-lg shrink-0 bg-amber-50 border border-amber-100" data-fallback-hide="true" />`
          : '<div class="w-16 h-16 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center shrink-0"><i class="fa-solid fa-user-graduate text-xl"></i></div>'
        }
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap mb-1">
            <span class="text-xs font-semibold px-2 py-0.5 rounded-md ${meta.badge}">${escapeHtml(meta.label)}</span>
            <span class="text-xs font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded-md">${escapeHtml(student.score)} • ${escapeHtml(student.score_label)}</span>
            <span class="text-xs text-slate-400">Thứ tự: #${escapeHtml(student.sort_order ?? 10)}</span>
          </div>
          <h3 class="font-bold text-slate-800 text-sm">${escapeHtml(student.name)}</h3>
          <p class="text-xs font-medium text-slate-600 mt-0.5">${escapeHtml(student.school)}</p>
          ${student.achievement ? `<p class="text-xs text-slate-500 line-clamp-2 mt-1">${escapeHtml(student.achievement)}</p>` : ''}
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-student-action="edit" data-student-id="${safeId}" title="Sửa học sinh"
            class="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button type="button" data-student-action="delete" data-student-id="${safeId}" title="Xóa học sinh"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function handleStudentFormSubmit(event) {
  event.preventDefault();
  const btn = document.getElementById('submit-student-btn');
  const statusEl = document.getElementById('student-compress-status');

  const editId = document.getElementById('edit-student-id')?.value || '';
  const oldUrl = document.getElementById('edit-student-old-url')?.value || null;
  const oldPath = document.getElementById('edit-student-old-path')?.value || null;

  const level = document.getElementById('student-level')?.value || 'tieu-hoc';
  const parsedSort = parseInt(document.getElementById('student-sort')?.value ?? '', 10);
  const sort_order = Number.isNaN(parsedSort) ? 10 : parsedSort;
  const name = (document.getElementById('student-name')?.value || '').trim();
  const school = (document.getElementById('student-school')?.value || '').trim();
  const score = (document.getElementById('student-score')?.value || '').trim();
  const score_label = (document.getElementById('student-score-label')?.value || '').trim();
  const achievement = (document.getElementById('student-achievement')?.value || '').trim();
  const imageFile = document.getElementById('student-image')?.files?.[0] || null;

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
      const uploaded = await MediaAPI.uploadImageToSupabase(imageFile, 'students', 900, 0.85);
      newlyUploadedPath = uploaded.filePath;
      if (statusEl) {
        statusEl.textContent = `Đã nén ảnh học sinh: ${uploaded.originalKB} KB → ${uploaded.compressedKB} KB (WebP)`;
        statusEl.classList.remove('hidden');
      }
      image_url = uploaded.publicUrl;
      file_path = uploaded.filePath;
      shouldDeleteOldPath = Boolean(oldPath && oldPath !== uploaded.filePath);
    }

    const payload = { level, sort_order, name, school, score, score_label, achievement, image_url, file_path };
    const { error } = editId ? await StudentsAPI.update(editId, payload) : await StudentsAPI.create(payload);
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

    alert(editId ? 'Cập nhật học sinh thành công!' : 'Đã thêm học sinh vào Bảng vàng!');
    resetStudentForm();
    if (onDataChangedCallback) onDataChangedCallback();
    await loadStudentsAdmin();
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
      btn.innerHTML = (document.getElementById('edit-student-id')?.value || '')
        ? '<i class="fa-solid fa-check"></i> Cập nhật học sinh Bảng vàng'
        : '<i class="fa-solid fa-floppy-disk"></i> Lưu học sinh Bảng vàng';
    }
  }
}

export function initStudentManager({ onDataChanged } = {}) {
  onDataChangedCallback = typeof onDataChanged === 'function' ? onDataChanged : null;
  if (listenersBound) return;
  listenersBound = true;

  document.getElementById('student-form')?.addEventListener('submit', handleStudentFormSubmit);
  document.getElementById('cancel-edit-student-btn')?.addEventListener('click', resetStudentForm);
  document.getElementById('filter-student-level')?.addEventListener('change', loadStudentsAdmin);

  document.getElementById('students-admin-list')?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-student-action]');
    if (!btn) return;
    const action = btn.dataset.studentAction;
    const studentId = btn.dataset.studentId;
    if (!studentId) return;

    if (action === 'edit') {
      startEditStudent(studentId);
    } else if (action === 'delete') {
      deleteStudent(studentId);
    }
  });
}
