// Sources: docs/02_REQUIREMENTS.md#FR-009; docs/02_REQUIREMENTS.md#FR-010; docs/architecture/admin-modules.md#3-lỗi--trùng-lặp-sẽ-xử-lý-ở-task-004
import { formatEventDateTime, getEventBadge } from '../shared/utils/date.js';
import { closeModal, escapeAttr, escapeHtml, openModal } from '../shared/utils/dom.js';
import { isSafeUrl, isVideoUrl, parseDriveFileId, parseYouTubeId } from '../shared/utils/media-url.js';

const POST_STATUS_META = {
  draft: { text: 'Nháp (ẩn công khai)', badgeClass: 'bg-slate-200 text-slate-700' },
  published: { text: 'Đã xuất bản', badgeClass: 'bg-emerald-100 text-emerald-800' },
  ended: { text: 'Đã kết thúc', badgeClass: 'bg-amber-200 text-amber-900' }
};

let previewMediaObjectUrl = null;
let previewTeacherObjectUrl = null;
let modalsBound = false;

function revokePostObjectUrl() {
  if (previewMediaObjectUrl) {
    URL.revokeObjectURL(previewMediaObjectUrl);
    previewMediaObjectUrl = null;
  }
}

function revokeTeacherObjectUrl() {
  if (previewTeacherObjectUrl) {
    URL.revokeObjectURL(previewTeacherObjectUrl);
    previewTeacherObjectUrl = null;
  }
}

function buildPostPreviewMediaHtml(fileInput, externalUrlInput, existingUrlInput) {
  revokePostObjectUrl();

  const file = fileInput?.files?.[0] || null;
  const externalUrl = (externalUrlInput?.value || '').trim();
  const existingUrl = (existingUrlInput?.value || '').trim();

  if (file) {
    previewMediaObjectUrl = URL.createObjectURL(file);
    if (file.type.startsWith('image/')) {
      return `<img src="${escapeAttr(previewMediaObjectUrl)}" alt="Ảnh xem trước" class="w-full max-h-96 object-cover" />`;
    }
    if (file.type.startsWith('video/')) {
      return `<video src="${escapeAttr(previewMediaObjectUrl)}" controls class="w-full max-h-96 bg-black"></video>`;
    }
    return `<p class="p-4 text-xs text-slate-600">Tệp đã chọn: <strong>${escapeHtml(file.name)}</strong></p>`;
  }

  const candidateUrl = externalUrl || existingUrl;
  if (candidateUrl) {
    if (!isSafeUrl(candidateUrl)) {
      return '<p class="p-4 text-xs text-red-600 font-medium">Liên kết media không hợp lệ hoặc không an toàn.</p>';
    }

    const ytId = parseYouTubeId(candidateUrl);
    if (ytId) {
      return `<div class="aspect-video w-full"><iframe src="https://www.youtube.com/embed/${escapeAttr(ytId)}" title="Xem trước video YouTube" class="w-full h-full border-0" allowfullscreen></iframe></div>`;
    }

    const driveId = parseDriveFileId(candidateUrl);
    if (driveId) {
      return `<div class="aspect-video w-full"><iframe src="https://drive.google.com/file/d/${escapeAttr(driveId)}/preview" title="Xem trước video Google Drive" class="w-full h-full border-0" allow="autoplay"></iframe></div>`;
    }

    if (isVideoUrl(candidateUrl)) {
      return `<video src="${escapeAttr(candidateUrl)}" controls playsinline preload="metadata" class="w-full max-h-96 bg-black"></video>`;
    }

    return `<img src="${escapeAttr(candidateUrl)}" alt="Ảnh xem trước" class="w-full max-h-96 object-cover" data-fallback-hide="true" />`;
  }

  return '<p class="p-4 text-xs text-slate-400 italic">Chưa chọn ảnh bìa, video hoặc link ngoài</p>';
}

export function openPostPreview() {
  const modal = document.getElementById('post-preview-modal');
  if (!modal) return;

  const catSelect = document.getElementById('post-category');
  const catText = catSelect?.selectedOptions?.[0]?.textContent?.trim() || '';
  const statusVal = document.getElementById('post-status')?.value || 'published';
  const rawEventDate = (document.getElementById('post-event-date')?.value || '').trim();
  const locationVal = (document.getElementById('post-location')?.value || '').trim();
  const isFeatured = Boolean(document.getElementById('post-is-featured')?.checked);
  const titleVal = (document.getElementById('post-title')?.value || '').trim();
  const summaryVal = (document.getElementById('post-summary')?.value || '').trim();
  const contentVal = (document.getElementById('post-content')?.value || '').trim();
  const authorVal = (document.getElementById('post-author')?.value || '').trim();

  const fileInput = document.getElementById('post-image');
  const externalUrlInput = document.getElementById('post-external-url');
  const existingUrlInput = document.getElementById('edit-post-old-url');

  const categoryEl = document.getElementById('preview-category');
  if (categoryEl) categoryEl.textContent = catText;

  const statusBadgeEl = document.getElementById('preview-status-badge');
  const parsedEventDate = rawEventDate ? new Date(rawEventDate) : null;
  const validEventDateIso = parsedEventDate && !Number.isNaN(parsedEventDate.getTime())
    ? parsedEventDate.toISOString()
    : null;

  if (statusBadgeEl) {
    const statusMeta = POST_STATUS_META[statusVal] || POST_STATUS_META.published;
    const autoBadge = statusVal === 'published' && validEventDateIso
      ? getEventBadge({ status: statusVal, event_date: validEventDateIso })
      : null;
    const labelText = autoBadge ? `${statusMeta.text} • ${autoBadge.label}` : statusMeta.text;
    statusBadgeEl.textContent = labelText;
    statusBadgeEl.className = `px-2 py-0.5 rounded-full text-xs font-semibold ${statusMeta.badgeClass}`;
  }

  const featuredEl = document.getElementById('preview-featured-badge');
  if (featuredEl) {
    featuredEl.classList.toggle('hidden', !isFeatured);
  }

  const eventMetaEl = document.getElementById('preview-event-meta');
  if (eventMetaEl) {
    const metaParts = [];
    if (validEventDateIso) {
      metaParts.push(
        `<span><i class="fa-regular fa-calendar mr-1 text-amber-600"></i>${escapeHtml(formatEventDateTime(validEventDateIso))}</span>`
      );
    }
    if (locationVal) {
      metaParts.push(
        `<span><i class="fa-solid fa-location-dot mr-1 text-amber-600"></i>${escapeHtml(locationVal)}</span>`
      );
    }

    if (metaParts.length > 0) {
      eventMetaEl.innerHTML = metaParts.join('');
      eventMetaEl.classList.remove('hidden');
    } else {
      eventMetaEl.innerHTML = '';
      eventMetaEl.classList.add('hidden');
    }
  }

  const titleEl = document.getElementById('preview-title');
  const authorEl = document.getElementById('preview-author');
  const summaryEl = document.getElementById('preview-summary');
  const contentEl = document.getElementById('preview-content');
  const mediaEl = document.getElementById('preview-media');

  if (titleEl) titleEl.textContent = titleVal || '(Chưa nhập tiêu đề bài viết)';
  if (authorEl) authorEl.textContent = `Người đăng: ${authorVal || 'Ban Học Thuật ABC'}`;
  if (summaryEl) summaryEl.textContent = summaryVal || '(Chưa nhập tóm tắt ngắn)';
  if (contentEl) contentEl.textContent = contentVal || '(Chưa nhập nội dung chi tiết)';
  if (mediaEl) mediaEl.innerHTML = buildPostPreviewMediaHtml(fileInput, externalUrlInput, existingUrlInput);

  openModal(modal);
}

export function closePostPreview() {
  const modal = document.getElementById('post-preview-modal');
  closeModal(modal);
  const mediaEl = document.getElementById('preview-media');
  if (mediaEl) mediaEl.innerHTML = '';
  revokePostObjectUrl();
}

export function confirmPublishFromPreview() {
  closePostPreview();
  const form = document.getElementById('post-form');
  if (form?.requestSubmit) {
    form.requestSubmit();
  } else {
    document.getElementById('submit-post-btn')?.click();
  }
}

export function openTeacherPreview() {
  const modal = document.getElementById('teacher-preview-modal');
  if (!modal) return;

  const catSelect = document.getElementById('teacher-category');
  const catText = catSelect?.selectedOptions?.[0]?.textContent?.trim() || '';
  const sortVal = document.getElementById('teacher-sort')?.value || '1';
  const nameVal = (document.getElementById('teacher-name')?.value || '').trim();
  const subjectVal = (document.getElementById('teacher-subject-label')?.value || '').trim();
  const badgeVal = (document.getElementById('teacher-badge')?.value || '').trim();
  const degreeVal = (document.getElementById('teacher-degree')?.value || '').trim();
  const summaryVal = (document.getElementById('teacher-summary')?.value || '').trim();
  const bioVal = (document.getElementById('teacher-bio')?.value || '').trim();
  const fileInput = document.getElementById('teacher-image');
  const existingUrl = (document.getElementById('edit-teacher-old-url')?.value || '').trim();

  revokeTeacherObjectUrl();

  const file = fileInput?.files?.[0] || null;
  const avatarEl = document.getElementById('preview-teacher-avatar');
  if (avatarEl) {
    if (file) {
      previewTeacherObjectUrl = URL.createObjectURL(file);
      avatarEl.innerHTML = `<img src="${escapeAttr(previewTeacherObjectUrl)}" alt="Ảnh xem trước" class="w-full h-full object-cover object-top" />`;
    } else if (existingUrl && isSafeUrl(existingUrl)) {
      avatarEl.innerHTML = `<img src="${escapeAttr(existingUrl)}" alt="Ảnh hiện tại" class="w-full h-full object-cover object-top" data-fallback-hide="true" />`;
    } else {
      avatarEl.innerHTML = '<i class="fa-solid fa-user-tie text-3xl text-amber-400"></i>';
    }
  }

  const catEl = document.getElementById('preview-teacher-category');
  const sortEl = document.getElementById('preview-teacher-sort');
  const badgeEl = document.getElementById('preview-teacher-badge');
  const nameEl = document.getElementById('preview-teacher-name');
  const subjectEl = document.getElementById('preview-teacher-subject');
  const degreeEl = document.getElementById('preview-teacher-degree');
  const summaryEl = document.getElementById('preview-teacher-summary');
  const bioEl = document.getElementById('preview-teacher-bio');

  if (catEl) catEl.textContent = catText;
  if (sortEl) sortEl.textContent = `Thứ tự: #${sortVal}`;
  if (badgeEl) badgeEl.textContent = badgeVal || 'Giáo viên';
  if (nameEl) nameEl.textContent = nameVal || '(Chưa nhập họ tên)';
  if (subjectEl) subjectEl.textContent = subjectVal || '(Chưa nhập môn phụ trách)';
  if (degreeEl) degreeEl.textContent = degreeVal || '(Chưa nhập học vị / chứng chỉ)';
  if (summaryEl) summaryEl.textContent = summaryVal || '(Chưa nhập tóm tắt ngắn)';
  if (bioEl) bioEl.textContent = bioVal || '(Chưa nhập tiểu sử chi tiết)';

  const previewGalleryEl = document.getElementById('preview-teacher-gallery');
  if (previewGalleryEl) {
    const allUrls = Array.from(document.querySelectorAll('#teacher-gallery-preview img'))
      .map((img) => img.getAttribute('src') || '')
      .filter((src) => src && (src.startsWith('blob:') || isSafeUrl(src)));
    if (allUrls.length > 0) {
      previewGalleryEl.innerHTML = allUrls
        .map((url) => `<img src="${escapeAttr(url)}" alt="Khoảnh khắc lớp học" class="aspect-[4/3] w-full rounded-xl object-cover border border-amber-100" />`)
        .join('');
      previewGalleryEl.classList.remove('hidden');
    } else {
      previewGalleryEl.innerHTML = '';
      previewGalleryEl.classList.add('hidden');
    }
  }

  openModal(modal);
}

export function closeTeacherPreview() {
  const modal = document.getElementById('teacher-preview-modal');
  closeModal(modal);
  const avatarEl = document.getElementById('preview-teacher-avatar');
  if (avatarEl) avatarEl.innerHTML = '';
  const previewGalleryEl = document.getElementById('preview-teacher-gallery');
  if (previewGalleryEl) {
    previewGalleryEl.innerHTML = '';
    previewGalleryEl.classList.add('hidden');
  }
  revokeTeacherObjectUrl();
}

export function confirmSaveTeacherFromPreview() {
  closeTeacherPreview();
  const form = document.getElementById('teacher-form');
  if (form?.requestSubmit) {
    form.requestSubmit();
  } else {
    document.getElementById('submit-teacher-btn')?.click();
  }
}

export function initPreviewModals() {
  if (modalsBound) return;
  modalsBound = true;

  document.getElementById('btn-preview-post')?.addEventListener('click', openPostPreview);
  document.getElementById('btn-confirm-publish-post')?.addEventListener('click', confirmPublishFromPreview);
  document.getElementById('btn-preview-teacher')?.addEventListener('click', openTeacherPreview);
  document.getElementById('btn-confirm-save-teacher')?.addEventListener('click', confirmSaveTeacherFromPreview);

  document.querySelectorAll('[data-close-modal="post-preview"]').forEach((btn) => {
    btn.addEventListener('click', closePostPreview);
  });
  document.querySelectorAll('[data-close-modal="teacher-preview"]').forEach((btn) => {
    btn.addEventListener('click', closeTeacherPreview);
  });

  const postModal = document.getElementById('post-preview-modal');
  postModal?.addEventListener('click', (event) => {
    if (event.target === postModal) closePostPreview();
  });

  const teacherModal = document.getElementById('teacher-preview-modal');
  teacherModal?.addEventListener('click', (event) => {
    if (event.target === teacherModal) closeTeacherPreview();
  });
}
