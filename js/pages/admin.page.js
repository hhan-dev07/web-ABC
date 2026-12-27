const CATEGORY_LABELS = {
  'su-kien': { text: 'Sự kiện', badge: 'bg-amber-100 text-amber-800' },
  'khai-giang': { text: 'Khai giảng', badge: 'bg-orange-100 text-orange-800' },
  'chia-se': { text: 'Chia sẻ', badge: 'bg-blue-100 text-blue-800' }
};

const TEACHER_CAT_LABELS = {
  'chu-dep': { text: 'Luyện chữ đẹp & Tiểu học', badge: 'bg-amber-100 text-amber-800' },
  'van-hoa': { text: 'Văn hóa (Toán – Văn – Anh – Lý)', badge: 'bg-blue-100 text-blue-800' },
  'nang-khieu': { text: 'Tin học IC3 & Năng khiếu', badge: 'bg-emerald-100 text-emerald-800' }
};

const STUDENT_LEVEL_LABELS = {
  'tieu-hoc': { text: 'Tiểu học', badge: 'bg-amber-100 text-amber-800' },
  'thcs': { text: 'THCS', badge: 'bg-blue-100 text-blue-800' },
  'thpt': { text: 'THPT', badge: 'bg-emerald-100 text-emerald-800' }
};

let cachedPosts = [];
let cachedTeachers = [];
let cachedStudents = [];
let cachedAnnouncements = [];
let currentMfaFactorId = null;

function switchAdminTab(tabName) {
  const btnNews = document.getElementById('admin-tab-news');
  const btnTeachers = document.getElementById('admin-tab-teachers');
  const btnStudents = document.getElementById('admin-tab-students');
  const btnAnnouncements = document.getElementById('admin-tab-announcements');
  const panelNews = document.getElementById('panel-news');
  const panelTeachers = document.getElementById('panel-teachers');
  const panelStudents = document.getElementById('panel-students');
  const panelAnnouncements = document.getElementById('panel-announcements');

  const activeClass = 'flex-1 min-w-[200px] py-3 px-4 rounded-xl font-bold text-sm bg-amber-500 text-white shadow-sm flex items-center justify-center gap-2 transition cursor-pointer';
  const inactiveClass = 'flex-1 min-w-[200px] py-3 px-4 rounded-xl font-bold text-sm bg-amber-50/70 hover:bg-amber-100 text-amber-900 flex items-center justify-center gap-2 transition cursor-pointer';

  [btnNews, btnTeachers, btnStudents, btnAnnouncements].forEach(b => { if (b) b.className = inactiveClass; });
  [panelNews, panelTeachers, panelStudents, panelAnnouncements].forEach(p => {
    if (!p) return;
    p.classList.add('hidden');
    p.classList.remove('grid');
  });

  if (tabName === 'teachers') {
    if (btnTeachers) btnTeachers.className = activeClass;
    if (panelTeachers) { panelTeachers.classList.remove('hidden'); panelTeachers.classList.add('grid'); }
    loadTeachersAdmin();
  } else if (tabName === 'students') {
    if (btnStudents) btnStudents.className = activeClass;
    if (panelStudents) { panelStudents.classList.remove('hidden'); panelStudents.classList.add('grid'); }
    loadStudentsAdmin();
  } else if (tabName === 'announcements') {
    if (btnAnnouncements) btnAnnouncements.className = activeClass;
    if (panelAnnouncements) { panelAnnouncements.classList.remove('hidden'); panelAnnouncements.classList.add('grid'); }
    loadAnnouncementsAdmin();
  } else {
    if (btnNews) btnNews.className = activeClass;
    if (panelNews) { panelNews.classList.remove('hidden'); panelNews.classList.add('grid'); }
    loadPosts();
  }
}

function showLoginSubView(viewName) {
  document.getElementById('login-form').classList.add('hidden');
  document.getElementById('mfa-enroll-box').classList.add('hidden');
  document.getElementById('mfa-verify-form').classList.add('hidden');

  if (viewName === 'enroll') {
    document.getElementById('login-subtitle').textContent = 'Bước 2/2: Thiết lập mã xác thực OTP';
    document.getElementById('mfa-enroll-box').classList.remove('hidden');
  } else if (viewName === 'verify') {
    document.getElementById('login-subtitle').textContent = 'Bước 2/2: Nhập mã OTP bảo mật';
    document.getElementById('mfa-verify-form').classList.remove('hidden');
    document.getElementById('mfa-verify-code').focus();
  } else {
    document.getElementById('login-subtitle').textContent = 'Đăng nhập bằng tài khoản Admin được cấp';
    document.getElementById('login-form').classList.remove('hidden');
  }
}

async function checkAuth() {
  const session = await AuthAPI.getSession();

  if (!session) {
    document.getElementById('login-section').classList.remove('hidden');
    document.getElementById('dashboard-section').classList.add('hidden');
    showLoginSubView('password');
    return;
  }

  const { data: aalData, error: aalError } = await AuthAPI.getAAL();
  if (aalError) return console.error('Lỗi kiểm tra MFA:', aalError.message);

  if (aalData.currentLevel === 'aal2') {
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.remove('hidden');
    document.getElementById('user-badge').textContent = `Đang đăng nhập (Bảo mật OTP): ${session.user.email}`;
    await Promise.all([loadSystemStats(), loadPosts(), loadTeachersAdmin(), loadStudentsAdmin(), loadAnnouncementsAdmin()]);
    return;
  }

  document.getElementById('login-section').classList.remove('hidden');
  document.getElementById('dashboard-section').classList.add('hidden');

  const { data: factorsData } = await AuthAPI.listFactors();
  const verifiedFactor = factorsData?.totp?.find(f => f.status === 'verified');

  if (verifiedFactor) {
    currentMfaFactorId = verifiedFactor.id;
    showLoginSubView('verify');
  } else {
    const unverifiedFactors = factorsData?.all?.filter(f => f.status === 'unverified') || [];
    for (const f of unverifiedFactors) {
      await AuthAPI.unenrollFactor(f.id);
    }

    const { data: enrollData, error: enrollErr } = await AuthAPI.enrollTOTP();
    if (enrollErr) return alert('Không thể khởi tạo mã QR OTP: ' + enrollErr.message);

    currentMfaFactorId = enrollData.id;
    document.getElementById('mfa-qr-img').src = enrollData.totp.qr_code;
    document.getElementById('mfa-secret-code').textContent = enrollData.totp.secret;
    showLoginSubView('enroll');
  }
}

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('admin-email').value.trim();
  const password = document.getElementById('admin-password').value;
  const errEl = document.getElementById('login-error');
  const btn = document.getElementById('login-btn');

  errEl.classList.add('hidden');
  btn.disabled = true;
  btn.textContent = 'Đang kiểm tra mật khẩu...';

  const { error } = await AuthAPI.signIn(email, password);
  btn.disabled = false;
  btn.textContent = 'Tiếp tục xác thực OTP';

  if (error) {
    errEl.textContent = 'Sai email hoặc mật khẩu quản trị. Vui lòng thử lại.';
    errEl.classList.remove('hidden');
  } else {
    checkAuth();
  }
});

document.getElementById('mfa-enroll-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = document.getElementById('mfa-enroll-code').value.trim();
  const errEl = document.getElementById('mfa-enroll-error');
  const btn = document.getElementById('mfa-enroll-btn');

  errEl.classList.add('hidden');
  btn.disabled = true;
  btn.textContent = 'Đang kích hoạt...';

  const { error } = await AuthAPI.verifyOTP(currentMfaFactorId, code);
  btn.disabled = false;
  btn.textContent = 'Kích hoạt OTP & Vào quản trị';

  if (error) {
    errEl.textContent = 'Mã OTP chưa đúng hoặc đã hết hạn. Vui lòng nhập 6 số mới nhất trên điện thoại.';
    errEl.classList.remove('hidden');
  } else {
    document.getElementById('mfa-enroll-code').value = '';
    checkAuth();
  }
});

document.getElementById('mfa-verify-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = document.getElementById('mfa-verify-code').value.trim();
  const errEl = document.getElementById('mfa-verify-error');
  const btn = document.getElementById('mfa-verify-btn');

  errEl.classList.add('hidden');
  btn.disabled = true;
  btn.textContent = 'Đang xác thực OTP...';

  const { error } = await AuthAPI.verifyOTP(currentMfaFactorId, code);
  btn.disabled = false;
  btn.textContent = 'Xác nhận mã OTP';

  if (error) {
    errEl.textContent = 'Mã OTP không chính xác. Vui lòng kiểm tra lại 6 chữ số trên điện thoại.';
    errEl.classList.remove('hidden');
  } else {
    document.getElementById('mfa-verify-code').value = '';
    checkAuth();
  }
});

async function handleLogout() {
  await AuthAPI.signOut();
  checkAuth();
}

async function loadSystemStats() {
  const [{ data, error }, { count: teacherCount }, studentsCountRes, announcementsCountRes] = await Promise.all([
    NewsAPI.getSystemStats(),
    TeachersAPI.count(),
    typeof StudentsAPI !== 'undefined' ? StudentsAPI.count() : Promise.resolve({ count: 0 }),
    typeof AnnouncementsAPI !== 'undefined' ? AnnouncementsAPI.count() : Promise.resolve({ count: 0 })
  ]);
  const studentCount = studentsCountRes?.count || 0;
  const announcementCount = announcementsCountRes?.count || 0;

  if (error || !data) {
    document.getElementById('storage-text').textContent = 'Chưa có dữ liệu';
    return;
  }

  const storageMB = (data.storage_bytes / (1024 * 1024)).toFixed(2);
  const storagePercent = Math.min((storageMB / 1024) * 100, 100).toFixed(1);
  const storageBar = document.getElementById('storage-bar');
  document.getElementById('storage-text').textContent = `${storageMB} MB / 1024 MB (${storagePercent}%)`;
  storageBar.style.width = `${Math.max(storagePercent, 2)}%`;

  storageBar.className = storagePercent > 85
    ? 'bg-red-500 h-full transition-all duration-500'
    : storagePercent > 65
      ? 'bg-amber-500 h-full transition-all duration-500'
      : 'bg-emerald-500 h-full transition-all duration-500';

  const dbMB = (data.db_bytes / (1024 * 1024)).toFixed(2);
  const dbPercent = Math.min((dbMB / 500) * 100, 100).toFixed(1);
  document.getElementById('db-text').textContent = `${dbMB} MB / 500 MB`;
  document.getElementById('db-bar').style.width = `${Math.max(dbPercent, 2)}%`;

  document.getElementById('total-posts-text').textContent = `${data.total_posts} bài • ${teacherCount || 0} GV • ${studentCount} HS • ${announcementCount} TB`;
  document.getElementById('category-breakdown').innerHTML = `
    <span class="px-2 py-1 bg-amber-50 text-amber-700 rounded-lg">Sự kiện: ${data.su_kien_count}</span>
    <span class="px-2 py-1 bg-orange-50 text-orange-700 rounded-lg">Khai giảng: ${data.khai_giang_count}</span>
    <span class="px-2 py-1 bg-blue-50 text-blue-700 rounded-lg">Chia sẻ: ${data.chia_se_count}</span>
  `;
}

// ==================== QUẢN LÝ BÀI VIẾT TIN TỨC ====================
function startEditPost(id) {
  const post = cachedPosts.find(p => p.id === id);
  if (!post) return;

  document.getElementById('edit-post-id').value = post.id;
  document.getElementById('edit-post-old-url').value = post.media_url || '';
  document.getElementById('edit-post-old-path').value = post.file_path || '';

  document.getElementById('post-category').value = post.category;
  document.getElementById('post-title').value = post.title;
  document.getElementById('post-summary').value = post.summary;
  document.getElementById('post-content').value = post.content;
  document.getElementById('post-author').value = post.author || 'Ban Học Thuật ABC';
  document.getElementById('post-external-url').value = post.file_path ? '' : (post.media_url || '');

  const hint = document.getElementById('post-edit-image-hint');
  hint.textContent = post.media_url
    ? 'Đang giữ ảnh/video hiện tại. Chỉ chọn tệp mới nếu muốn thay đổi.'
    : 'Bài viết chưa có ảnh/video. Bạn có thể tải tệp mới lên.';
  hint.classList.remove('hidden');

  const clearWrap = document.getElementById('post-clear-media-wrap');
  const clearChk = document.getElementById('post-clear-media');
  if (clearChk) clearChk.checked = false;
  if (clearWrap) {
    clearWrap.classList.toggle('hidden', !post.media_url);
    clearWrap.classList.toggle('flex', Boolean(post.media_url));
  }

  document.getElementById('post-form-heading').innerHTML = '<i class="fa-solid fa-pen text-amber-500"></i> Chỉnh Sửa Bài Viết';
  document.getElementById('submit-post-btn').innerHTML = '<i class="fa-solid fa-check"></i> Cập nhật bài viết';
  document.getElementById('cancel-edit-post-btn').classList.remove('hidden');
  document.getElementById('panel-news').scrollIntoView({ behavior: 'smooth' });
}

function resetPostForm() {
  document.getElementById('post-form').reset();
  document.getElementById('edit-post-id').value = '';
  document.getElementById('edit-post-old-url').value = '';
  document.getElementById('edit-post-old-path').value = '';
  document.getElementById('post-author').value = 'Ban Học Thuật ABC';
  document.getElementById('post-edit-image-hint').classList.add('hidden');
  const clearWrap = document.getElementById('post-clear-media-wrap');
  const clearChk = document.getElementById('post-clear-media');
  if (clearChk) clearChk.checked = false;
  if (clearWrap) {
    clearWrap.classList.add('hidden');
    clearWrap.classList.remove('flex');
  }
  document.getElementById('compress-status').classList.add('hidden');
  document.getElementById('video-upload-progress-wrap').classList.add('hidden');
  document.getElementById('post-form-heading').innerHTML = '<i class="fa-solid fa-pen-to-square text-amber-500"></i> Đăng Bài Viết Mới';
  document.getElementById('submit-post-btn').innerHTML = '<i class="fa-solid fa-paper-plane"></i> Xuất bản bài viết';
  document.getElementById('cancel-edit-post-btn').classList.add('hidden');
}

document.getElementById('post-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('submit-post-btn');
  const statusEl = document.getElementById('compress-status');
  const progressWrap = document.getElementById('video-upload-progress-wrap');
  const progressBar = document.getElementById('video-upload-progress-bar');
  const progressText = document.getElementById('video-upload-progress-text');

  const editId = document.getElementById('edit-post-id').value;
  const oldUrl = document.getElementById('edit-post-old-url').value || null;
  const oldPath = document.getElementById('edit-post-old-path').value || null;

  const category = document.getElementById('post-category').value;
  const title = document.getElementById('post-title').value.trim();
  const summary = document.getElementById('post-summary').value.trim();
  const content = document.getElementById('post-content').value.trim();
  const author = document.getElementById('post-author').value.trim();
  const selectedFile = document.getElementById('post-image').files[0];
  const externalUrl = document.getElementById('post-external-url').value.trim();
  const clearMedia = Boolean(document.getElementById('post-clear-media')?.checked);

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý & lưu...';
  progressWrap.classList.add('hidden');

  let newlyUploadedPath = null;
  try {
    let mediaUrl = clearMedia ? null : (externalUrl || oldUrl);
    let filePath = clearMedia ? null : (externalUrl ? null : oldPath);

    if (selectedFile) {
      const isVideo = selectedFile.type.startsWith('video/') || /\.(mp4|mov|webm|avi)$/i.test(selectedFile.name);

      if (isVideo) {
        const sizeMB = (selectedFile.size / (1024 * 1024)).toFixed(1);
        progressWrap.classList.remove('hidden');
        progressBar.style.width = '0%';
        progressText.textContent = `Đang tải video (${sizeMB} MB) lên Cloudinary: 0%`;

        mediaUrl = await MediaAPI.uploadVideoToCloudinary(selectedFile, (percent) => {
          progressBar.style.width = `${percent}%`;
          progressText.textContent = `Đang tải video (${sizeMB} MB) lên Cloudinary: ${percent}%`;
        });

        filePath = null;
        statusEl.textContent = `Đã tải video lên Cloudinary thành công (${sizeMB} MB)!`;
        statusEl.classList.remove('hidden');
      } else {
        const uploaded = await MediaAPI.uploadImageToSupabase(selectedFile, category);
        statusEl.textContent = `Đã nén ảnh: ${uploaded.originalKB} KB → ${uploaded.compressedKB} KB (WebP)`;
        statusEl.classList.remove('hidden');

        mediaUrl = uploaded.publicUrl;
        filePath = uploaded.filePath;
        newlyUploadedPath = uploaded.filePath;
      }
    }

    const payload = { category, title, summary, content, author, media_url: mediaUrl, file_path: filePath };
    const { error } = editId ? await NewsAPI.update(editId, payload) : await NewsAPI.create(payload);
    if (error) {
      if (newlyUploadedPath) await MediaAPI.removeFromSupabase(newlyUploadedPath);
      throw error;
    }

    if (oldPath && (selectedFile || externalUrl || clearMedia)) {
      await MediaAPI.removeFromSupabase(oldPath);
    }

    alert(editId ? 'Cập nhật bài viết thành công!' : 'Đăng bài viết thành công!');
    resetPostForm();
    loadSystemStats();
    loadPosts();
  } catch (err) {
    alert('Có lỗi xảy ra: ' + (err?.message || err));
  } finally {
    btn.disabled = false;
    btn.innerHTML = editId
      ? '<i class="fa-solid fa-check"></i> Cập nhật bài viết'
      : '<i class="fa-solid fa-paper-plane"></i> Xuất bản bài viết';
  }
});

async function loadPosts() {
  const listEl = document.getElementById('posts-list');
  const filterCat = document.getElementById('filter-category').value;
  const { data, error } = await NewsAPI.getAll(filterCat);

  if (error) {
    listEl.innerHTML = `<p class="text-sm text-red-500">Lỗi tải dữ liệu: ${escapeHtml(error.message)}</p>`;
    return;
  }

  cachedPosts = data || [];
  if (cachedPosts.length === 0) {
    listEl.innerHTML = `<p class="text-sm text-slate-400 text-center py-8">Chưa có bài viết nào trong mục này.</p>`;
    return;
  }

  listEl.innerHTML = cachedPosts.map((post) => {
    const cat = CATEGORY_LABELS[post.category] || { text: post.category, badge: 'bg-slate-100 text-slate-700' };
    const dateStr = new Date(post.created_at).toLocaleDateString('vi-VN');
    const isVideoUrl = post.media_url && (/\/video\/upload\//i.test(post.media_url) || /\.(mp4|webm|mov)(\?|$)/i.test(post.media_url));
    const safeMediaUrl = escapeAttrUrl(post.media_url);
    const safeId = escapeHtml(post.id);

    let thumbHtml = `<div class="w-20 h-20 rounded-lg bg-amber-50 text-amber-400 flex items-center justify-center flex-shrink-0"><i class="fa-solid fa-newspaper text-2xl"></i></div>`;
    if (isVideoUrl && safeMediaUrl) {
      thumbHtml = `<div class="w-20 h-20 rounded-lg bg-slate-900 text-amber-400 flex flex-col items-center justify-center flex-shrink-0 text-xs font-bold gap-1"><i class="fa-solid fa-circle-play text-2xl"></i><span>VIDEO</span></div>`;
    } else if (safeMediaUrl) {
      thumbHtml = `<img src="${safeMediaUrl}" alt="" class="w-20 h-20 object-cover rounded-lg flex-shrink-0 bg-slate-100" onerror="this.style.display='none'" />`;
    }

    return `
      <div class="p-4 rounded-xl border border-slate-200 hover:border-amber-300 transition flex gap-3.5 items-start">
        ${thumbHtml}
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap mb-1">
            <span class="text-xs font-semibold px-2 py-0.5 rounded-md ${cat.badge}">${escapeHtml(cat.text)}</span>
            <span class="text-xs text-slate-400">${escapeHtml(dateStr)} • ${escapeHtml(post.author)}</span>
          </div>
          <h3 class="font-bold text-slate-800 text-sm line-clamp-1">${escapeHtml(post.title)}</h3>
          <p class="text-xs text-slate-500 line-clamp-2 mt-0.5">${escapeHtml(post.summary)}</p>
          <div class="mt-2">
            <a href="news.html?id=db-${encodeURIComponent(post.id)}" target="_blank" rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#DC2626] bg-red-50 hover:bg-red-100 border border-red-200/70 px-2.5 py-1 rounded-lg transition">
              <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
              <span>Xem trang bài viết</span>
            </a>
          </div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-action="edit-post" data-id="${safeId}" title="Sửa bài viết"
            class="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button type="button" data-action="delete-post" data-id="${safeId}" title="Xóa bài viết"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function deletePost(id) {
  const post = cachedPosts.find(p => String(p.id) === String(id));
  if (!confirm('Bạn có chắc chắn muốn xóa bài viết này?')) return;
  const { error } = await NewsAPI.delete(id);
  if (error) {
    alert('Lỗi khi xóa bài: ' + error.message);
    return;
  }
  if (post?.file_path) {
    await MediaAPI.removeFromSupabase(post.file_path);
  }
  if (document.getElementById('edit-post-id').value == id) resetPostForm();
  loadSystemStats();
  loadPosts();
}

// ==================== QUẢN LÝ ĐỘI NGŨ GIÁO VIÊN ====================
let currentTeacherGallery = [];
let pendingGalleryFiles = [];
let removedGalleryPaths = [];

function normalizeAdminGallery(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map(item => (typeof item === 'string' ? { url: item, path: '', caption: '' } : item))
    .filter(item => item && item.url)
    .map(item => ({
      url: String(item.url).trim(),
      path: String(item.path || '').trim(),
      caption: String(item.caption || '').trim()
    }));
}

function renderAdminTeacherGalleryPreview() {
  const wrap = document.getElementById('teacher-gallery-preview');
  if (!wrap) return;

  const existingHtml = currentTeacherGallery.map((img, idx) => `
    <div class="relative aspect-[4/3] rounded-lg overflow-hidden border border-amber-200 bg-white group">
      <img src="${escapeAttrUrl(img.url)}" alt="Ảnh lớp học" class="w-full h-full object-cover" />
      <button type="button" data-remove-existing-gallery="${idx}" title="Xóa ảnh này"
        class="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-600/90 hover:bg-red-700 text-white text-[10px] flex items-center justify-center shadow cursor-pointer">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>
  `).join('');

  const pendingHtml = pendingGalleryFiles.map((item, idx) => `
    <div class="relative aspect-[4/3] rounded-lg overflow-hidden border-2 border-dashed border-orange-300 bg-orange-50 group">
      <img src="${escapeAttrUrl(item.previewUrl, true)}" alt="Ảnh mới chọn" class="w-full h-full object-cover" />
      <span class="absolute bottom-1 left-1 bg-orange-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">Mới</span>
      <button type="button" data-remove-pending-gallery="${idx}" title="Bỏ ảnh này"
        class="absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-800/85 hover:bg-red-600 text-white text-[10px] flex items-center justify-center shadow cursor-pointer">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>
  `).join('');

  wrap.innerHTML = existingHtml + pendingHtml;
}

function clearPendingGalleryFiles() {
  pendingGalleryFiles.forEach(item => {
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
  });
  pendingGalleryFiles = [];
  const input = document.getElementById('teacher-gallery');
  if (input) input.value = '';
}

document.getElementById('teacher-gallery')?.addEventListener('change', (e) => {
  const files = Array.from(e.target.files || []).filter(f => f.type.startsWith('image/'));
  files.forEach(file => {
    pendingGalleryFiles.push({
      file,
      previewUrl: URL.createObjectURL(file)
    });
  });
  e.target.value = '';
  renderAdminTeacherGalleryPreview();
});

document.getElementById('teacher-gallery-preview')?.addEventListener('click', (e) => {
  const removeExistingBtn = e.target.closest('button[data-remove-existing-gallery]');
  if (removeExistingBtn) {
    const idx = parseInt(removeExistingBtn.dataset.removeExistingGallery, 10);
    const [removed] = currentTeacherGallery.splice(idx, 1);
    if (removed?.path) removedGalleryPaths.push(removed.path);
    renderAdminTeacherGalleryPreview();
    return;
  }
  const removePendingBtn = e.target.closest('button[data-remove-pending-gallery]');
  if (removePendingBtn) {
    const idx = parseInt(removePendingBtn.dataset.removePendingGallery, 10);
    const [removed] = pendingGalleryFiles.splice(idx, 1);
    if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
    renderAdminTeacherGalleryPreview();
  }
});

function isMissingProfileColumnError(err) {
  const msg = String(err?.message || '').toLowerCase();
  return (
    (msg.includes('quote') || msg.includes('highlights') || msg.includes('gallery_images') || msg.includes('is_pinned')) &&
    (msg.includes('column') || msg.includes('schema cache') || msg.includes('does not exist'))
  );
}

function startEditTeacher(id) {
  const t = cachedTeachers.find(item => String(item.id) === String(id));
  if (!t) return;

  document.getElementById('edit-teacher-id').value = t.id;
  document.getElementById('edit-teacher-old-url').value = t.image_url || '';
  document.getElementById('edit-teacher-old-path').value = t.file_path || '';

  document.getElementById('teacher-category').value = t.category || 'chu-dep';
  document.getElementById('teacher-sort').value = t.sort_order ?? 10;
  const pinnedChk = document.getElementById('teacher-is-pinned');
  if (pinnedChk) pinnedChk.checked = Boolean(t.is_pinned);
  document.getElementById('teacher-name').value = t.name;
  document.getElementById('teacher-subject-label').value = t.subject_label;
  document.getElementById('teacher-badge').value = t.badge;
  document.getElementById('teacher-degree').value = t.degree;
  document.getElementById('teacher-summary').value = t.summary;
  document.getElementById('teacher-bio').value = t.bio;

  const quoteInput = document.getElementById('teacher-quote');
  if (quoteInput) quoteInput.value = t.quote || '';
  const highlightsInput = document.getElementById('teacher-highlights');
  if (highlightsInput) {
    highlightsInput.value = Array.isArray(t.highlights) ? t.highlights.join('\n') : (t.highlights || '');
  }

  clearPendingGalleryFiles();
  removedGalleryPaths = [];
  currentTeacherGallery = normalizeAdminGallery(t.gallery_images);
  renderAdminTeacherGalleryPreview();

  const hint = document.getElementById('teacher-edit-image-hint');
  hint.textContent = t.image_url
    ? 'Đang giữ ảnh chân dung hiện tại. Chỉ chọn tệp mới nếu muốn đổi ảnh.'
    : 'Chưa có ảnh chân dung. Bạn có thể chọn tệp ảnh để tải lên.';
  hint.classList.remove('hidden');

  document.getElementById('teacher-form-heading').innerHTML = '<i class="fa-solid fa-user-pen text-amber-500"></i> Sửa Hồ Sơ Giáo Viên';
  document.getElementById('submit-teacher-btn').innerHTML = '<i class="fa-solid fa-check"></i> Cập nhật hồ sơ giáo viên';
  document.getElementById('cancel-edit-teacher-btn').classList.remove('hidden');
  document.getElementById('panel-teachers').scrollIntoView({ behavior: 'smooth' });
}

function resetTeacherForm() {
  document.getElementById('teacher-form').reset();
  document.getElementById('edit-teacher-id').value = '';
  document.getElementById('edit-teacher-old-url').value = '';
  document.getElementById('edit-teacher-old-path').value = '';
  document.getElementById('teacher-sort').value = '1';
  const pinnedChk = document.getElementById('teacher-is-pinned');
  if (pinnedChk) pinnedChk.checked = false;
  document.getElementById('teacher-edit-image-hint').classList.add('hidden');
  document.getElementById('teacher-compress-status').classList.add('hidden');
  document.getElementById('teacher-gallery-status')?.classList.add('hidden');
  clearPendingGalleryFiles();
  currentTeacherGallery = [];
  removedGalleryPaths = [];
  renderAdminTeacherGalleryPreview();
  document.getElementById('teacher-form-heading').innerHTML = '<i class="fa-solid fa-user-plus text-amber-500"></i> Thêm Giáo Viên Mới';
  document.getElementById('submit-teacher-btn').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu hồ sơ giáo viên';
  document.getElementById('cancel-edit-teacher-btn').classList.add('hidden');
}

document.getElementById('teacher-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('submit-teacher-btn');
  const statusEl = document.getElementById('teacher-compress-status');
  const galleryStatusEl = document.getElementById('teacher-gallery-status');

  const editId = document.getElementById('edit-teacher-id').value;
  const oldUrl = document.getElementById('edit-teacher-old-url').value || null;
  const oldPath = document.getElementById('edit-teacher-old-path').value || null;

  const category = document.getElementById('teacher-category').value;
  const sort_order = parseInt(document.getElementById('teacher-sort').value, 10) || 10;
  const is_pinned = Boolean(document.getElementById('teacher-is-pinned')?.checked);
  const name = document.getElementById('teacher-name').value.trim();
  const subject_label = document.getElementById('teacher-subject-label').value.trim();
  const badge = document.getElementById('teacher-badge').value.trim();
  const degree = document.getElementById('teacher-degree').value.trim();
  const summary = document.getElementById('teacher-summary').value.trim();
  const bio = document.getElementById('teacher-bio').value.trim();
  const quote = (document.getElementById('teacher-quote')?.value || '').trim();
  const highlights = (document.getElementById('teacher-highlights')?.value || '')
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 4);
  const imageFile = document.getElementById('teacher-image').files[0];

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu hồ sơ...';

  let newlyUploadedPath = null;
  const newlyUploadedGalleryPaths = [];
  try {
    let image_url = oldUrl;
    let file_path = oldPath;

    if (imageFile) {
      const uploaded = await MediaAPI.uploadImageToSupabase(imageFile, 'teachers', 900, 0.85);
      statusEl.textContent = `Đã nén ảnh chân dung: ${uploaded.originalKB} KB → ${uploaded.compressedKB} KB (WebP)`;
      statusEl.classList.remove('hidden');

      image_url = uploaded.publicUrl;
      file_path = uploaded.filePath;
      newlyUploadedPath = uploaded.filePath;
    }

    const uploadedGalleryItems = [];
    if (pendingGalleryFiles.length > 0) {
      for (let i = 0; i < pendingGalleryFiles.length; i++) {
        if (galleryStatusEl) {
          galleryStatusEl.textContent = `Đang tải ảnh lớp học ${i + 1}/${pendingGalleryFiles.length}...`;
          galleryStatusEl.classList.remove('hidden');
        }
        const up = await MediaAPI.uploadImageToSupabase(pendingGalleryFiles[i].file, 'teachers/gallery', 1200, 0.82);
        newlyUploadedGalleryPaths.push(up.filePath);
        uploadedGalleryItems.push({ url: up.publicUrl, path: up.filePath, caption: '' });
      }
      if (galleryStatusEl) {
        galleryStatusEl.textContent = `Đã tải lên ${uploadedGalleryItems.length} ảnh lớp học (WebP)!`;
      }
    }

    const finalGallery = [...currentTeacherGallery, ...uploadedGalleryItems];
    const basePayload = { category, sort_order, name, subject_label, badge, degree, summary, bio, image_url, file_path };
    const fullPayload = { ...basePayload, is_pinned, quote, highlights, gallery_images: finalGallery };

    let res = editId ? await TeachersAPI.update(editId, fullPayload) : await TeachersAPI.create(fullPayload);
    let savedWithoutProfileCols = false;

    if (res.error && isMissingProfileColumnError(res.error)) {
      for (const p of newlyUploadedGalleryPaths) {
        await MediaAPI.removeFromSupabase(p);
      }
      res = editId ? await TeachersAPI.update(editId, basePayload) : await TeachersAPI.create(basePayload);
      savedWithoutProfileCols = !res.error;
    }

    if (res.error) {
      if (newlyUploadedPath) await MediaAPI.removeFromSupabase(newlyUploadedPath);
      for (const p of newlyUploadedGalleryPaths) {
        await MediaAPI.removeFromSupabase(p);
      }
      throw res.error;
    }

    if (oldPath && newlyUploadedPath) {
      await MediaAPI.removeFromSupabase(oldPath);
    }
    if (!savedWithoutProfileCols) {
      for (const removedPath of removedGalleryPaths) {
        await MediaAPI.removeFromSupabase(removedPath);
      }
    }

    const savedRow = Array.isArray(res.data) ? res.data[0] : res.data;
    const savedId = savedRow?.id || editId;
    const profileLink = savedId ? `teacher.html?id=gv-db-${savedId}` : '';

    if (savedWithoutProfileCols) {
      alert(
        'Đã lưu thông tin cơ bản giáo viên!\n\n' +
        'Lưu ý: Bảng teachers trên Supabase chưa có cột mới (is_pinned, quote, highlights, gallery_images). ' +
        'Hãy chạy mục 6 & 7 trong file backend/schema.sql trên Supabase SQL Editor để bật tính năng ghim đầu trang, trích dẫn, điểm nổi bật và ảnh lớp học.'
      );
    } else {
      alert(
        (editId ? 'Cập nhật hồ sơ giáo viên thành công!' : 'Thêm giáo viên mới thành công!') +
        (profileLink ? `\n\nTrang Profile riêng đã sẵn sàng tại:\n${profileLink}` : '')
      );
    }

    resetTeacherForm();
    loadSystemStats();
    loadTeachersAdmin();
  } catch (err) {
    alert('Có lỗi xảy ra: ' + (err?.message || err));
  } finally {
    btn.disabled = false;
    btn.innerHTML = editId
      ? '<i class="fa-solid fa-check"></i> Cập nhật hồ sơ giáo viên'
      : '<i class="fa-solid fa-floppy-disk"></i> Lưu hồ sơ giáo viên';
  }
});

async function loadTeachersAdmin() {
  const listEl = document.getElementById('teachers-admin-list');
  const filterCat = document.getElementById('filter-teacher-cat').value;
  const { data, error } = await TeachersAPI.getAll(filterCat);

  if (error) {
    listEl.innerHTML = `<p class="text-sm text-red-500">Lỗi tải danh sách giáo viên: ${escapeHtml(error.message)}</p>`;
    return;
  }

  cachedTeachers = data || [];
  if (cachedTeachers.length === 0) {
    listEl.innerHTML = `<p class="text-sm text-slate-400 text-center py-8">Chưa có giáo viên nào được thêm trên hệ thống.</p>`;
    return;
  }

  listEl.innerHTML = cachedTeachers.map((t) => {
    const cat = TEACHER_CAT_LABELS[t.category] || { text: t.category, badge: 'bg-slate-100 text-slate-700' };
    const safeImageUrl = escapeAttrUrl(t.image_url);
    const safeId = escapeHtml(t.id);
    const profileHref = `teacher.html?id=gv-db-${encodeURIComponent(t.id)}`;
    const galleryCount = Array.isArray(t.gallery_images) ? t.gallery_images.length : 0;
    const isPinned = Boolean(t.is_pinned);

    return `
      <div class="p-4 rounded-xl border ${isPinned ? 'border-amber-400 bg-amber-50/40' : 'border-slate-200'} hover:border-amber-300 transition flex gap-3.5 items-start">
        ${safeImageUrl
          ? `<img src="${safeImageUrl}" alt="${escapeHtml(t.name)}" class="w-16 h-20 object-cover object-top rounded-lg flex-shrink-0 bg-amber-50 border border-amber-100" onerror="this.style.display='none'" />`
          : `<div class="w-16 h-20 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center flex-shrink-0"><i class="fa-solid fa-user-tie text-2xl"></i></div>`
        }
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap mb-1">
            ${isPinned ? `<span class="text-[11px] font-bold px-2 py-0.5 rounded-md bg-red-100 text-[#DC2626]"><i class="fa-solid fa-thumbtack mr-1"></i>Ghim khung đầu</span>` : ''}
            <span class="text-xs font-semibold px-2 py-0.5 rounded-md ${cat.badge}">${escapeHtml(cat.text)}</span>
            <span class="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">${escapeHtml(t.badge)}</span>
            <span class="text-xs text-slate-400">Thứ tự: #${escapeHtml(t.sort_order)}</span>
            ${galleryCount > 0 ? `<span class="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md"><i class="fa-regular fa-images mr-1"></i>${galleryCount} ảnh lớp</span>` : ''}
          </div>
          <h3 class="font-bold text-slate-800 text-sm">${escapeHtml(t.name)}</h3>
          <p class="text-xs font-medium text-amber-700 mt-0.5">${escapeHtml(t.subject_label)} • ${escapeHtml(t.degree)}</p>
          <p class="text-xs text-slate-500 line-clamp-2 mt-1">${escapeHtml(t.summary)}</p>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <label class="inline-flex items-center gap-1.5 text-[11px] font-bold ${isPinned ? 'text-[#DC2626] bg-amber-100 border-amber-300' : 'text-slate-600 bg-slate-50 border-slate-200 hover:bg-amber-50'} border px-2.5 py-1 rounded-lg transition cursor-pointer select-none">
              <input type="checkbox" data-action="toggle-pin-teacher" data-id="${safeId}" ${isPinned ? 'checked' : ''}
                class="w-3.5 h-3.5 rounded border-amber-400 text-[#DC2626] focus:ring-amber-500 cursor-pointer" />
              <span>Ghim đầu trang</span>
            </label>
            <a href="${profileHref}" target="_blank" rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#DC2626] bg-red-50 hover:bg-red-100 border border-red-200/70 px-2.5 py-1 rounded-lg transition">
              <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
              <span>Xem trang Profile riêng</span>
            </a>
            <button type="button" data-action="copy-teacher-link" data-id="${safeId}"
              class="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition cursor-pointer">
              <i class="fa-regular fa-copy text-[10px]"></i>
              <span>Copy link</span>
            </button>
          </div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-action="edit-teacher" data-id="${safeId}" title="Sửa hồ sơ giáo viên"
            class="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button type="button" data-action="delete-teacher" data-id="${safeId}" title="Xóa giáo viên"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function deleteTeacher(id) {
  const teacher = cachedTeachers.find(item => String(item.id) === String(id));
  if (!confirm('Bạn có chắc chắn muốn xóa hồ sơ giáo viên này?')) return;
  const { error } = await TeachersAPI.delete(id);
  if (error) {
    alert('Lỗi khi xóa giáo viên: ' + error.message);
    return;
  }
  if (teacher?.file_path) {
    await MediaAPI.removeFromSupabase(teacher.file_path);
  }
  const gallery = normalizeAdminGallery(teacher?.gallery_images);
  for (const img of gallery) {
    if (img.path) await MediaAPI.removeFromSupabase(img.path);
  }
  if (document.getElementById('edit-teacher-id').value == id) resetTeacherForm();
  loadSystemStats();
  loadTeachersAdmin();
}

// ==================== QUẢN LÝ HỌC SINH THÀNH TÍCH CAO ====================
function startEditStudent(id) {
  const s = cachedStudents.find(item => String(item.id) === String(id));
  if (!s) return;

  document.getElementById('edit-student-id').value = s.id;
  document.getElementById('edit-student-old-url').value = s.image_url || '';
  document.getElementById('edit-student-old-path').value = s.file_path || '';

  document.getElementById('student-level').value = s.level || 'tieu-hoc';
  document.getElementById('student-sort').value = s.sort_order ?? 10;
  document.getElementById('student-name').value = s.name || '';
  document.getElementById('student-school').value = s.school || '';
  document.getElementById('student-score').value = s.score || '';
  document.getElementById('student-score-label').value = s.score_label || '';
  document.getElementById('student-achievement').value = s.achievement || '';

  const hint = document.getElementById('student-edit-image-hint');
  hint.textContent = s.image_url
    ? 'Đang giữ ảnh học sinh hiện tại. Chỉ chọn tệp mới nếu muốn đổi ảnh.'
    : 'Chưa có ảnh học sinh. Bạn có thể chọn ảnh để tải lên.';
  hint.classList.remove('hidden');

  document.getElementById('student-form-heading').innerHTML = '<i class="fa-solid fa-pen text-amber-500"></i> Sửa Học Sinh Thành Tích Cao';
  document.getElementById('submit-student-btn').innerHTML = '<i class="fa-solid fa-check"></i> Cập nhật học sinh';
  document.getElementById('cancel-edit-student-btn').classList.remove('hidden');
  document.getElementById('panel-students').scrollIntoView({ behavior: 'smooth' });
}

function resetStudentForm() {
  document.getElementById('student-form')?.reset();
  document.getElementById('edit-student-id').value = '';
  document.getElementById('edit-student-old-url').value = '';
  document.getElementById('edit-student-old-path').value = '';
  document.getElementById('student-sort').value = '1';
  document.getElementById('student-edit-image-hint').classList.add('hidden');
  document.getElementById('student-compress-status').classList.add('hidden');
  document.getElementById('student-form-heading').innerHTML = '<i class="fa-solid fa-trophy text-amber-500"></i> Thêm Học Sinh Thành Tích Cao';
  document.getElementById('submit-student-btn').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu học sinh thành tích cao';
  document.getElementById('cancel-edit-student-btn').classList.add('hidden');
}

document.getElementById('student-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('submit-student-btn');
  const statusEl = document.getElementById('student-compress-status');

  const editId = document.getElementById('edit-student-id').value;
  const oldUrl = document.getElementById('edit-student-old-url').value || null;
  const oldPath = document.getElementById('edit-student-old-path').value || null;

  const level = document.getElementById('student-level').value;
  const sort_order = parseInt(document.getElementById('student-sort').value, 10) || 10;
  const name = document.getElementById('student-name').value.trim();
  const school = document.getElementById('student-school').value.trim();
  const score = document.getElementById('student-score').value.trim();
  const score_label = document.getElementById('student-score-label').value.trim();
  const achievement = document.getElementById('student-achievement').value.trim();
  const imageFile = document.getElementById('student-image').files[0];

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu học sinh...';

  let newlyUploadedPath = null;
  try {
    let image_url = oldUrl;
    let file_path = oldPath;

    if (imageFile) {
      const uploaded = await MediaAPI.uploadImageToSupabase(imageFile, 'students', 900, 0.85);
      statusEl.textContent = `Đã nén ảnh học sinh: ${uploaded.originalKB} KB → ${uploaded.compressedKB} KB (WebP)`;
      statusEl.classList.remove('hidden');

      image_url = uploaded.publicUrl;
      file_path = uploaded.filePath;
      newlyUploadedPath = uploaded.filePath;
    }

    const payload = { level, sort_order, name, school, score, score_label, achievement, image_url, file_path };
    const { error } = editId ? await StudentsAPI.update(editId, payload) : await StudentsAPI.create(payload);
    if (error) {
      if (newlyUploadedPath) await MediaAPI.removeFromSupabase(newlyUploadedPath);
      throw error;
    }

    if (oldPath && newlyUploadedPath) {
      await MediaAPI.removeFromSupabase(oldPath);
    }

    alert(editId ? 'Cập nhật học sinh thành công!' : 'Thêm học sinh thành tích cao thành công!');
    resetStudentForm();
    loadSystemStats();
    loadStudentsAdmin();
  } catch (err) {
    alert('Có lỗi xảy ra: ' + (err?.message || err));
  } finally {
    btn.disabled = false;
    btn.innerHTML = editId
      ? '<i class="fa-solid fa-check"></i> Cập nhật học sinh'
      : '<i class="fa-solid fa-floppy-disk"></i> Lưu học sinh thành tích cao';
  }
});

async function loadStudentsAdmin() {
  const listEl = document.getElementById('students-admin-list');
  const filterSelect = document.getElementById('filter-student-level');
  if (!listEl || typeof StudentsAPI === 'undefined') return;

  const filterLevel = filterSelect ? filterSelect.value : 'all';
  const { data, error } = await StudentsAPI.getAll(filterLevel);

  if (error) {
    listEl.innerHTML = `<div class="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
      <p class="font-bold mb-1">Chưa tải được bảng <code>top_students</code> trên Supabase</p>
      <p>${escapeHtml(error.message)}</p>
      <p class="mt-1">Hãy chạy mục <strong>5. BẢNG HỌC SINH THÀNH TÍCH CAO</strong> trong file <code>backend/schema.sql</code> trên Supabase SQL Editor rồi tải lại trang.</p>
    </div>`;
    return;
  }

  cachedStudents = data || [];
  if (cachedStudents.length === 0) {
    listEl.innerHTML = `<p class="text-sm text-slate-400 text-center py-8">Chưa có học sinh nào trong khối này.</p>`;
    return;
  }

  listEl.innerHTML = cachedStudents.map((s) => {
    const lvl = STUDENT_LEVEL_LABELS[s.level] || { text: s.level, badge: 'bg-slate-100 text-slate-700' };
    const safeImageUrl = escapeAttrUrl(s.image_url);
    const safeId = escapeHtml(s.id);

    return `
      <div class="p-4 rounded-xl border border-slate-200 hover:border-amber-300 transition flex gap-3.5 items-start">
        <div class="relative w-20 h-16 rounded-lg overflow-hidden bg-amber-50 border border-amber-100 flex-shrink-0 flex items-center justify-center">
          ${safeImageUrl
            ? `<img src="${safeImageUrl}" alt="${escapeHtml(s.name)}" class="w-full h-full object-cover object-top" onerror="this.style.display='none'" />`
            : `<i class="fa-solid fa-user-graduate text-xl text-amber-500"></i>`
          }
          <span class="absolute top-0 right-0 bg-[#DC2626] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-bl-md">${escapeHtml(s.score)}</span>
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap mb-1">
            <span class="text-xs font-semibold px-2 py-0.5 rounded-md ${lvl.badge}">${escapeHtml(lvl.text)}</span>
            <span class="text-xs font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded-md">${escapeHtml(s.score)} • ${escapeHtml(s.score_label)}</span>
            <span class="text-xs text-slate-400">Thứ tự: #${escapeHtml(s.sort_order)}</span>
          </div>
          <h3 class="font-bold text-slate-800 text-sm">${escapeHtml(s.name)}</h3>
          <p class="text-xs font-medium text-slate-600 mt-0.5">${escapeHtml(s.school)}</p>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-action="edit-student" data-id="${safeId}" title="Sửa học sinh"
            class="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button type="button" data-action="delete-student" data-id="${safeId}" title="Xóa học sinh"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function deleteStudent(id) {
  const student = cachedStudents.find(item => String(item.id) === String(id));
  if (!confirm('Bạn có chắc chắn muốn xóa học sinh này khỏi Bảng vàng?')) return;
  const { error } = await StudentsAPI.delete(id);
  if (error) {
    alert('Lỗi khi xóa học sinh: ' + error.message);
    return;
  }
  if (student?.file_path) {
    await MediaAPI.removeFromSupabase(student.file_path);
  }
  if (document.getElementById('edit-student-id').value == id) resetStudentForm();
  loadSystemStats();
  loadStudentsAdmin();
}

async function exportBackupJSON() {
  const [newsRes, teachersRes, studentsRes, announcementsRes] = await Promise.all([
    NewsAPI.getAll(),
    TeachersAPI.getAll(),
    typeof StudentsAPI !== 'undefined' ? StudentsAPI.getAll() : Promise.resolve({ data: [], error: null }),
    typeof AnnouncementsAPI !== 'undefined' ? AnnouncementsAPI.getAll() : Promise.resolve({ data: [], error: null })
  ]);
  if (newsRes.error || teachersRes.error) return alert('Không thể tải dữ liệu sao lưu.');

  const backupPayload = {
    exported_at: new Date().toISOString(),
    news_posts: newsRes.data,
    teachers: teachersRes.data,
    top_students: studentsRes?.error ? [] : (studentsRes?.data || []),
    announcements: announcementsRes?.error ? [] : (announcementsRes?.data || [])
  };

  const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-trungtam-abc-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

document.getElementById('posts-list')?.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id) || btn.dataset.id;
  if (btn.dataset.action === 'edit-post') startEditPost(id);
  if (btn.dataset.action === 'delete-post') deletePost(id);
});

async function toggleTeacherPin(id, isPinned, checkboxEl) {
  if (checkboxEl) checkboxEl.disabled = true;
  const { error } = await TeachersAPI.update(id, { is_pinned: isPinned });
  if (checkboxEl) checkboxEl.disabled = false;

  if (error) {
    if (checkboxEl) checkboxEl.checked = !isPinned;
    if (isMissingProfileColumnError(error)) {
      alert(
        'Bảng teachers trên Supabase chưa có cột is_pinned.\n' +
        'Hãy chạy mục 7 trong file backend/schema.sql trên Supabase SQL Editor rồi thử lại.'
      );
    } else {
      alert('Lỗi khi cập nhật trạng thái ghim: ' + error.message);
    }
    return;
  }

  if (String(document.getElementById('edit-teacher-id').value) === String(id)) {
    const formPinnedChk = document.getElementById('teacher-is-pinned');
    if (formPinnedChk) formPinnedChk.checked = isPinned;
  }
  loadTeachersAdmin();
}

document.getElementById('teachers-admin-list')?.addEventListener('change', (e) => {
  const chk = e.target.closest('input[data-action="toggle-pin-teacher"]');
  if (!chk) return;
  const id = Number(chk.dataset.id) || chk.dataset.id;
  toggleTeacherPin(id, chk.checked, chk);
});

document.getElementById('teachers-admin-list')?.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id) || btn.dataset.id;
  if (btn.dataset.action === 'edit-teacher') startEditTeacher(id);
  if (btn.dataset.action === 'delete-teacher') deleteTeacher(id);
  if (btn.dataset.action === 'copy-teacher-link') {
    const fullUrl = new URL(`teacher.html?id=gv-db-${encodeURIComponent(id)}`, window.location.href).href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fullUrl).then(
        () => alert('Đã copy link Profile giáo viên:\n' + fullUrl),
        () => prompt('Copy link Profile giáo viên:', fullUrl)
      );
    } else {
      prompt('Copy link Profile giáo viên:', fullUrl);
    }
  }
});

document.getElementById('students-admin-list')?.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id) || btn.dataset.id;
  if (btn.dataset.action === 'edit-student') startEditStudent(id);
  if (btn.dataset.action === 'delete-student') deleteStudent(id);
});

checkAuth();
let previewMediaObjectUrl = null;

function getYouTubeEmbedUrl(url) {
  if (!url) return "";
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : "";
}

function buildPreviewMediaHtml(fileInput, externalUrlInput) {
  if (previewMediaObjectUrl) {
    URL.revokeObjectURL(previewMediaObjectUrl);
    previewMediaObjectUrl = null;
  }

  const file = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
  const externalUrl = externalUrlInput ? externalUrlInput.value.trim() : "";
  const clearMedia = Boolean(document.getElementById("post-clear-media")?.checked);
  const fallbackOldUrl = clearMedia ? "" : (document.getElementById("edit-post-old-url")?.value || "").trim();
  const effectiveUrl = externalUrl || fallbackOldUrl;

  // 1. Ưu tiên ảnh hoặc video đang chọn từ máy tính
  if (file) {
    previewMediaObjectUrl = URL.createObjectURL(file);
    const safeBlobUrl = escapeAttrUrl(previewMediaObjectUrl, true);
    if (file.type.startsWith("image/") && safeBlobUrl) {
      return `<img src="${safeBlobUrl}" alt="Ảnh xem trước" class="w-full max-h-96 object-cover" />`;
    }
    if (file.type.startsWith("video/") && safeBlobUrl) {
      return `<video src="${safeBlobUrl}" controls class="w-full max-h-96 bg-black"></video>`;
    }
    return `<p class="p-4 text-xs text-slate-600">Tệp đã chọn: <strong>${escapeHtml(file.name)}</strong></p>`;
  }

  // 2. Nếu không chọn file thì kiểm tra link YouTube (mới nhập hoặc đang lưu)
  const ytEmbed = getYouTubeEmbedUrl(effectiveUrl);
  if (ytEmbed) {
    return `<div class="aspect-video w-full"><iframe src="${escapeAttrUrl(ytEmbed)}" class="w-full h-full" allowfullscreen></iframe></div>`;
  }

  // 3. Video Cloudinary / MP4 / WebM đã lưu
  const safeEffectiveUrl = escapeAttrUrl(effectiveUrl);
  if (safeEffectiveUrl && (/\/video\/upload\//i.test(effectiveUrl) || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(effectiveUrl))) {
    return `<video src="${safeEffectiveUrl}" controls class="w-full max-h-96 bg-black"></video>`;
  }

  // 4. Ảnh đã lưu (Supabase WebP) hoặc link ngoài khác
  if (safeEffectiveUrl) {
    if (/\.(webp|jpe?g|png|gif|avif)(\?.*)?$/i.test(effectiveUrl) || effectiveUrl.includes('/storage/v1/object/public/')) {
      return `<img src="${safeEffectiveUrl}" alt="Ảnh xem trước" class="w-full max-h-96 object-cover" />`;
    }
    return `<p class="p-4 text-xs text-slate-600 break-all">Link đính kèm: <a href="${safeEffectiveUrl}" target="_blank" rel="noopener noreferrer" class="text-amber-700 underline">${escapeHtml(effectiveUrl)}</a></p>`;
  }

  return `<p class="p-4 text-xs text-slate-400 italic">Chưa chọn ảnh bìa, video hoặc link ngoài</p>`;
}

function openPostPreview() {
  const modal = document.getElementById("post-preview-modal");
  if (!modal) return;

  const catSelect = document.getElementById("post-category");
  const catText = catSelect && catSelect.selectedOptions[0] ? catSelect.selectedOptions[0].textContent.trim() : "";
  const titleVal = (document.getElementById("post-title")?.value || "").trim();
  const summaryVal = (document.getElementById("post-summary")?.value || "").trim();
  const contentVal = (document.getElementById("post-content")?.value || "").trim();
  const authorVal = (document.getElementById("post-author")?.value || "").trim();
  const fileInput = document.getElementById("post-image");
  const externalUrlInput = document.getElementById("post-external-url");

  document.getElementById("preview-category").textContent = catText;
  document.getElementById("preview-title").textContent = titleVal || "(Chưa nhập tiêu đề bài viết)";
  document.getElementById("preview-author").textContent = `Người đăng: ${authorVal || "Ban Học Thuật ABC"}`;
  document.getElementById("preview-summary").textContent = summaryVal || "(Chưa nhập tóm tắt ngắn)";
  document.getElementById("preview-content").textContent = contentVal || "(Chưa nhập nội dung chi tiết)";
  document.getElementById("preview-media").innerHTML = buildPreviewMediaHtml(fileInput, externalUrlInput);

  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closePostPreview() {
  const modal = document.getElementById("post-preview-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  if (previewMediaObjectUrl) {
    URL.revokeObjectURL(previewMediaObjectUrl);
    previewMediaObjectUrl = null;
  }
}

function confirmPublishFromPreview() {
  closePostPreview();
  const submitBtn = document.getElementById("submit-post-btn");
  if (submitBtn) {
    submitBtn.click();
  }
}

let previewTeacherObjectUrl = null;

function openTeacherPreview() {
  const modal = document.getElementById("teacher-preview-modal");
  if (!modal) return;

  const catSelect = document.getElementById("teacher-category");
  const catText = catSelect && catSelect.selectedOptions[0] ? catSelect.selectedOptions[0].textContent.trim() : "";
  const sortVal = document.getElementById("teacher-sort")?.value || "1";
  const nameVal = (document.getElementById("teacher-name")?.value || "").trim();
  const subjectVal = (document.getElementById("teacher-subject-label")?.value || "").trim();
  const badgeVal = (document.getElementById("teacher-badge")?.value || "").trim();
  const degreeVal = (document.getElementById("teacher-degree")?.value || "").trim();
  const summaryVal = (document.getElementById("teacher-summary")?.value || "").trim();
  const bioVal = (document.getElementById("teacher-bio")?.value || "").trim();
  const fileInput = document.getElementById("teacher-image");

  if (previewTeacherObjectUrl) {
    URL.revokeObjectURL(previewTeacherObjectUrl);
    previewTeacherObjectUrl = null;
  }

  const file = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
  const oldTeacherUrl = (document.getElementById("edit-teacher-old-url")?.value || "").trim();
  const avatarEl = document.getElementById("preview-teacher-avatar");
  if (file) {
    previewTeacherObjectUrl = URL.createObjectURL(file);
    const safeBlobUrl = escapeAttrUrl(previewTeacherObjectUrl, true);
    avatarEl.innerHTML = safeBlobUrl
      ? `<img src="${safeBlobUrl}" alt="Ảnh xem trước" class="w-full h-full object-cover object-top" />`
      : `<i class="fa-solid fa-user-tie text-3xl text-amber-400"></i>`;
  } else if (oldTeacherUrl) {
    const safeOldTeacherUrl = escapeAttrUrl(oldTeacherUrl);
    avatarEl.innerHTML = safeOldTeacherUrl
      ? `<img src="${safeOldTeacherUrl}" alt="Ảnh hiện tại" class="w-full h-full object-cover object-top" />`
      : `<i class="fa-solid fa-user-tie text-3xl text-amber-400"></i>`;
  } else {
    avatarEl.innerHTML = `<i class="fa-solid fa-user-tie text-3xl text-amber-400"></i>`;
  }

  const quoteVal = (document.getElementById("teacher-quote")?.value || "").trim();
  const highlightsList = (document.getElementById("teacher-highlights")?.value || "")
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  const previewQuoteEl = document.getElementById("preview-teacher-quote");
  if (previewQuoteEl) {
    if (quoteVal) {
      previewQuoteEl.textContent = `“${quoteVal}”`;
      previewQuoteEl.classList.remove("hidden");
    } else {
      previewQuoteEl.classList.add("hidden");
    }
  }

  const previewHighlightsEl = document.getElementById("preview-teacher-highlights");
  if (previewHighlightsEl) {
    if (highlightsList.length > 0) {
      previewHighlightsEl.innerHTML = highlightsList.map(h => `
        <div class="flex items-start gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 font-medium">
          <i class="fa-solid fa-award text-[#DC2626] mt-0.5 shrink-0"></i>
          <span>${escapeHtml(h)}</span>
        </div>
      `).join("");
      previewHighlightsEl.classList.remove("hidden");
    } else {
      previewHighlightsEl.innerHTML = "";
      previewHighlightsEl.classList.add("hidden");
    }
  }

  const previewGalleryEl = document.getElementById("preview-teacher-gallery");
  if (previewGalleryEl) {
    const thumbs = [
      ...currentTeacherGallery.map(img => escapeAttrUrl(img.url)),
      ...pendingGalleryFiles.map(item => escapeAttrUrl(item.previewUrl, true))
    ].filter(Boolean);
    if (thumbs.length > 0) {
      previewGalleryEl.innerHTML = thumbs.map(src => `
        <div class="aspect-[4/3] rounded-lg overflow-hidden bg-amber-50 border border-amber-200">
          <img src="${src}" alt="Ảnh lớp học" class="w-full h-full object-cover" />
        </div>
      `).join("");
      previewGalleryEl.classList.remove("hidden");
    } else {
      previewGalleryEl.innerHTML = "";
      previewGalleryEl.classList.add("hidden");
    }
  }

  document.getElementById("preview-teacher-category").textContent = catText;
  document.getElementById("preview-teacher-sort").textContent = `Thứ tự: #${sortVal}`;
  const previewPinnedEl = document.getElementById("preview-teacher-pinned");
  if (previewPinnedEl) {
    previewPinnedEl.classList.toggle("hidden", !document.getElementById("teacher-is-pinned")?.checked);
  }
  document.getElementById("preview-teacher-badge").textContent = badgeVal || "Giáo viên";
  document.getElementById("preview-teacher-name").textContent = nameVal || "(Chưa nhập họ tên)";
  document.getElementById("preview-teacher-subject").textContent = subjectVal || "(Chưa nhập môn phụ trách)";
  document.getElementById("preview-teacher-degree").textContent = degreeVal || "(Chưa nhập học vị / chứng chỉ)";
  document.getElementById("preview-teacher-summary").textContent = summaryVal || "(Chưa nhập tóm tắt ngắn)";
  document.getElementById("preview-teacher-bio").textContent = bioVal || "(Chưa nhập tiểu sử chi tiết)";

  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeTeacherPreview() {
  const modal = document.getElementById("teacher-preview-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  if (previewTeacherObjectUrl) {
    URL.revokeObjectURL(previewTeacherObjectUrl);
    previewTeacherObjectUrl = null;
  }
}

function confirmSaveTeacherFromPreview() {
  closeTeacherPreview();
  const submitBtn = document.getElementById("submit-teacher-btn");
  if (submitBtn) {
    submitBtn.click();
  }
}

let previewStudentObjectUrl = null;

function openStudentPreview() {
  const modal = document.getElementById("student-preview-modal");
  if (!modal) return;

  const levelSelect = document.getElementById("student-level");
  const levelText = levelSelect && levelSelect.selectedOptions[0] ? levelSelect.selectedOptions[0].textContent.trim() : "";
  const sortVal = document.getElementById("student-sort")?.value || "1";
  const nameVal = (document.getElementById("student-name")?.value || "").trim();
  const schoolVal = (document.getElementById("student-school")?.value || "").trim();
  const scoreVal = (document.getElementById("student-score")?.value || "").trim();
  const scoreLabelVal = (document.getElementById("student-score-label")?.value || "").trim();
  const achievementVal = (document.getElementById("student-achievement")?.value || "").trim();
  const fileInput = document.getElementById("student-image");

  if (previewStudentObjectUrl) {
    URL.revokeObjectURL(previewStudentObjectUrl);
    previewStudentObjectUrl = null;
  }

  const file = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
  const oldStudentUrl = (document.getElementById("edit-student-old-url")?.value || "").trim();
  const photoEl = document.getElementById("preview-student-photo");
  if (file) {
    previewStudentObjectUrl = URL.createObjectURL(file);
    const safeBlobUrl = escapeAttrUrl(previewStudentObjectUrl, true);
    photoEl.innerHTML = safeBlobUrl
      ? `<img src="${safeBlobUrl}" alt="Ảnh xem trước học sinh" class="w-full h-full object-cover object-top" />`
      : `<i class="fa-solid fa-user-graduate text-4xl text-amber-400"></i>`;
  } else if (oldStudentUrl) {
    const safeOldUrl = escapeAttrUrl(oldStudentUrl);
    photoEl.innerHTML = safeOldUrl
      ? `<img src="${safeOldUrl}" alt="Ảnh hiện tại" class="w-full h-full object-cover object-top" />`
      : `<i class="fa-solid fa-user-graduate text-4xl text-amber-400"></i>`;
  } else {
    photoEl.innerHTML = `<i class="fa-solid fa-user-graduate text-4xl text-amber-400"></i>`;
  }

  document.getElementById("preview-student-level").textContent = levelText;
  document.getElementById("preview-student-sort").textContent = `Thứ tự: #${sortVal}`;
  document.getElementById("preview-student-score").textContent = scoreVal || "—";
  document.getElementById("preview-student-score-label").textContent = scoreLabelVal || "Thành tích";
  document.getElementById("preview-student-name").textContent = nameVal || "(Chưa nhập họ tên)";
  document.getElementById("preview-student-school").textContent = schoolVal || "(Chưa nhập trường học)";
  document.getElementById("preview-student-achievement").textContent = achievementVal || "(Chưa nhập mô tả chi tiết)";

  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeStudentPreview() {
  const modal = document.getElementById("student-preview-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  if (previewStudentObjectUrl) {
    URL.revokeObjectURL(previewStudentObjectUrl);
    previewStudentObjectUrl = null;
  }
}

function confirmSaveStudentFromPreview() {
  closeStudentPreview();
  const submitBtn = document.getElementById("submit-student-btn");
  if (submitBtn) {
    submitBtn.click();
  }
}

// ==================== QUẢN LÝ THÔNG BÁO SỰ KIỆN (CHUÔNG) ====================
let announcementDatePicker = null;
let selectedTimeHour = '08';
let selectedTimeMinute = '30';

function initAnnouncementDateTimePickers() {
  const dateEl = document.getElementById('announcement-event-date');
  if (dateEl && typeof flatpickr !== 'undefined' && !announcementDatePicker) {
    announcementDatePicker = flatpickr(dateEl, {
      locale: 'vn',
      dateFormat: 'Y-m-d',
      altInput: true,
      altFormat: 'd/m/Y',
      altInputClass: 'w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none text-sm bg-white cursor-pointer',
      disableMobile: true
    });
  }

  const hourInput = document.getElementById('announcement-event-hour');
  const popover = document.getElementById('custom-time-popover');
  const hoursCol = document.getElementById('custom-time-hours');
  const minsCol = document.getElementById('custom-time-minutes');
  const clearBtn = document.getElementById('clear-time-btn');
  const wrap = document.getElementById('time-picker-wrap');
  if (!hourInput || !popover || !hoursCol || !minsCol || hourInput.dataset.pickerInit === '1') return;
  hourInput.dataset.pickerInit = '1';

  const renderTimeColumns = () => {
    const hours = Array.from({ length: 17 }, (_, i) => String(i + 6).padStart(2, '0')); // 06 -> 22
    const mins = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];

    hoursCol.innerHTML = hours.map(h => `
      <button type="button" data-pick-hour="${h}"
        class="w-full py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${h === selectedTimeHour ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-700 hover:bg-amber-50'}">
        ${h} giờ
      </button>
    `).join('');

    minsCol.innerHTML = mins.map(m => `
      <button type="button" data-pick-min="${m}"
        class="w-full py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${m === selectedTimeMinute ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-700 hover:bg-amber-50'}">
        ${m} phút
      </button>
    `).join('');
  };

  const applyTimeValue = () => {
    hourInput.value = `${selectedTimeHour}:${selectedTimeMinute}`;
    renderTimeColumns();
  };

  hourInput.addEventListener('click', (e) => {
    e.stopPropagation();
    const cur = (hourInput.value || '').trim();
    if (/^\d{2}:\d{2}$/.test(cur)) {
      const [h, m] = cur.split(':');
      selectedTimeHour = h;
      selectedTimeMinute = m;
    }
    renderTimeColumns();
    popover.classList.toggle('hidden');
  });

  popover.addEventListener('click', (e) => {
    e.stopPropagation();
    const quick = e.target.closest('button[data-quick-time]');
    if (quick) {
      const [h, m] = quick.dataset.quickTime.split(':');
      selectedTimeHour = h;
      selectedTimeMinute = m;
      applyTimeValue();
      popover.classList.add('hidden');
      return;
    }
    const hBtn = e.target.closest('button[data-pick-hour]');
    if (hBtn) {
      selectedTimeHour = hBtn.dataset.pickHour;
      applyTimeValue();
      return;
    }
    const mBtn = e.target.closest('button[data-pick-min]');
    if (mBtn) {
      selectedTimeMinute = mBtn.dataset.pickMin;
      applyTimeValue();
      popover.classList.add('hidden');
    }
  });

  clearBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    hourInput.value = '';
    popover.classList.add('hidden');
  });

  document.addEventListener('click', (e) => {
    if (wrap && !wrap.contains(e.target)) {
      popover.classList.add('hidden');
    }
  });
}

initAnnouncementDateTimePickers();

function buildAnnouncementEventTimeString() {
  const dateVal = (document.getElementById('announcement-event-date')?.value || '').trim();
  const hourVal = (document.getElementById('announcement-event-hour')?.value || '').trim();
  const locVal = (document.getElementById('announcement-event-location')?.value || '').trim();

  let datePart = '';
  if (dateVal) {
    const [y, m, d] = dateVal.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    const weekdays = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    const wd = !isNaN(dt.getTime()) ? weekdays[dt.getDay()] : '';
    const dd = String(d).padStart(2, '0');
    const mm = String(m).padStart(2, '0');
    datePart = wd ? `${wd}, ${dd}/${mm}/${y}` : `${dd}/${mm}/${y}`;
  }

  const timeDate = [hourVal, datePart].filter(Boolean).join(' ');
  return [timeDate, locVal].filter(Boolean).join(' • ');
}

function parseAnnouncementEventTimeToInputs(rawStr) {
  const dateInput = document.getElementById('announcement-event-date');
  const hourInput = document.getElementById('announcement-event-hour');
  const locInput = document.getElementById('announcement-event-location');
  if (dateInput) dateInput.value = '';
  if (hourInput) hourInput.value = '';
  if (locInput) locInput.value = '';

  const text = String(rawStr || '').trim();
  if (!text) return;

  const parts = text.split('•').map(s => s.trim());
  const timePart = parts[0] || '';
  if (parts.length > 1 && locInput) {
    locInput.value = parts.slice(1).join(' • ');
  }

  const hourMatch = timePart.match(/\b(\d{1,2}:\d{2})\b/);
  if (hourMatch && hourInput) {
    const [hh, mm] = hourMatch[1].split(':');
    hourInput.value = `${String(hh).padStart(2, '0')}:${mm}`;
  }

  const dateMatch = timePart.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
  if (dateMatch && dateInput) {
    const dd = String(dateMatch[1]).padStart(2, '0');
    const mm = String(dateMatch[2]).padStart(2, '0');
    const yyyy = dateMatch[3];
    const isoDate = `${yyyy}-${mm}-${dd}`;
    if (announcementDatePicker) {
      announcementDatePicker.setDate(isoDate, false);
    } else {
      dateInput.value = isoDate;
    }
  } else {
    if (announcementDatePicker) announcementDatePicker.clear();
    if (!hourMatch && locInput && !locInput.value) {
      locInput.value = text;
    }
  }
}

function startEditAnnouncement(id) {
  const a = cachedAnnouncements.find(item => String(item.id) === String(id));
  if (!a) return;

  document.getElementById('edit-announcement-id').value = a.id;
  document.getElementById('edit-announcement-old-url').value = a.image_url || '';
  document.getElementById('edit-announcement-old-path').value = a.file_path || '';

  document.getElementById('announcement-badge').value = a.badge || 'Sắp diễn ra';
  document.getElementById('announcement-sort').value = a.sort_order ?? 1;
  document.getElementById('announcement-is-active').checked = Boolean(a.is_active);
  document.getElementById('announcement-title').value = a.title || '';
  parseAnnouncementEventTimeToInputs(a.event_time || '');
  document.getElementById('announcement-summary').value = a.summary || '';
  document.getElementById('announcement-content').value = a.content || '';

  const hint = document.getElementById('announcement-edit-image-hint');
  hint.textContent = a.image_url
    ? 'Đang giữ ảnh poster hiện tại. Chỉ chọn tệp mới nếu muốn đổi ảnh.'
    : 'Chưa có ảnh poster. Bạn có thể chọn ảnh để tải lên.';
  hint.classList.remove('hidden');

  document.getElementById('announcement-form-heading').innerHTML = '<i class="fa-solid fa-pen text-amber-500"></i> Sửa Thông Báo Sự Kiện';
  document.getElementById('submit-announcement-btn').innerHTML = '<i class="fa-solid fa-check"></i> Cập nhật thông báo';
  document.getElementById('cancel-edit-announcement-btn').classList.remove('hidden');
  document.getElementById('panel-announcements').scrollIntoView({ behavior: 'smooth' });
}

function resetAnnouncementForm() {
  document.getElementById('announcement-form')?.reset();
  if (announcementDatePicker) announcementDatePicker.clear();
  document.getElementById('custom-time-popover')?.classList.add('hidden');
  document.getElementById('edit-announcement-id').value = '';
  document.getElementById('edit-announcement-old-url').value = '';
  document.getElementById('edit-announcement-old-path').value = '';
  document.getElementById('announcement-badge').value = 'Sắp diễn ra';
  document.getElementById('announcement-sort').value = '1';
  document.getElementById('announcement-is-active').checked = true;
  document.getElementById('announcement-edit-image-hint')?.classList.add('hidden');
  document.getElementById('announcement-compress-status')?.classList.add('hidden');
  document.getElementById('announcement-form-heading').innerHTML = '<i class="fa-solid fa-bullhorn text-amber-500"></i> Thêm Thông Báo Sự Kiện';
  document.getElementById('submit-announcement-btn').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu thông báo';
  document.getElementById('cancel-edit-announcement-btn')?.classList.add('hidden');
}

document.getElementById('announcement-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('submit-announcement-btn');
  const statusEl = document.getElementById('announcement-compress-status');

  const editId = document.getElementById('edit-announcement-id').value;
  const oldUrl = document.getElementById('edit-announcement-old-url').value || null;
  const oldPath = document.getElementById('edit-announcement-old-path').value || null;

  const badge = document.getElementById('announcement-badge').value.trim() || 'Sắp diễn ra';
  const sort_order = parseInt(document.getElementById('announcement-sort').value, 10) || 1;
  const is_active = Boolean(document.getElementById('announcement-is-active')?.checked);
  const title = document.getElementById('announcement-title').value.trim();
  const event_time = buildAnnouncementEventTimeString();
  const summary = document.getElementById('announcement-summary').value.trim();
  const content = document.getElementById('announcement-content').value.trim();
  const imageFile = document.getElementById('announcement-image').files[0];

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu thông báo...';

  let newlyUploadedPath = null;
  try {
    let image_url = oldUrl;
    let file_path = oldPath;

    if (imageFile) {
      const uploaded = await MediaAPI.uploadImageToSupabase(imageFile, 'announcements', 1200, 0.85);
      statusEl.textContent = `Đã nén ảnh poster: ${uploaded.originalKB} KB → ${uploaded.compressedKB} KB (WebP)`;
      statusEl.classList.remove('hidden');

      image_url = uploaded.publicUrl;
      file_path = uploaded.filePath;
      newlyUploadedPath = uploaded.filePath;
    }

    const payload = { badge, sort_order, is_active, title, event_time, summary, content, image_url, file_path };
    const { error } = editId ? await AnnouncementsAPI.update(editId, payload) : await AnnouncementsAPI.create(payload);
    if (error) {
      if (newlyUploadedPath) await MediaAPI.removeFromSupabase(newlyUploadedPath);
      throw error;
    }

    if (oldPath && newlyUploadedPath) {
      await MediaAPI.removeFromSupabase(oldPath);
    }

    alert(editId ? 'Cập nhật thông báo thành công!' : 'Đã thêm thông báo lên chuông thành công!');
    resetAnnouncementForm();
    loadSystemStats();
    loadAnnouncementsAdmin();
  } catch (err) {
    alert('Có lỗi xảy ra: ' + (err?.message || err));
  } finally {
    btn.disabled = false;
    btn.innerHTML = editId
      ? '<i class="fa-solid fa-check"></i> Cập nhật thông báo'
      : '<i class="fa-solid fa-floppy-disk"></i> Lưu thông báo';
  }
});

async function loadAnnouncementsAdmin() {
  const listEl = document.getElementById('announcements-admin-list');
  if (!listEl || typeof AnnouncementsAPI === 'undefined') return;

  const { data, error } = await AnnouncementsAPI.getAll(false);
  if (error) {
    listEl.innerHTML = `<div class="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
      <p class="font-bold mb-1">Chưa tải được bảng <code>announcements</code> trên Supabase</p>
      <p>${escapeHtml(error.message)}</p>
      <p class="mt-1">Hãy chạy mục <strong>8. BẢNG THÔNG BÁO SỰ KIỆN SẮP DIỄN RA</strong> trong file <code>backend/schema.sql</code> trên Supabase SQL Editor rồi tải lại trang.</p>
    </div>`;
    return;
  }

  cachedAnnouncements = data || [];
  if (cachedAnnouncements.length === 0) {
    listEl.innerHTML = `<p class="text-sm text-slate-400 text-center py-8">Chưa có thông báo nào. Hãy thêm sự kiện sắp diễn ra bên trái.</p>`;
    return;
  }

  listEl.innerHTML = cachedAnnouncements.map((a) => {
    const safeImageUrl = escapeAttrUrl(a.image_url);
    const safeId = escapeHtml(a.id);
    const isActive = Boolean(a.is_active);

    return `
      <div class="p-4 rounded-xl border ${isActive ? 'border-amber-300 bg-amber-50/30' : 'border-slate-200 opacity-75'} hover:border-amber-400 transition flex gap-3.5 items-start">
        <div class="w-20 h-20 rounded-lg overflow-hidden bg-amber-50 border border-amber-100 flex-shrink-0 flex items-center justify-center">
          ${safeImageUrl
            ? `<img src="${safeImageUrl}" alt="${escapeHtml(a.title)}" class="w-full h-full object-cover" onerror="this.style.display='none'" />`
            : `<i class="fa-solid fa-bullhorn text-2xl text-amber-500"></i>`
          }
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap mb-1">
            <span class="text-[11px] font-bold px-2 py-0.5 rounded-md ${isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}">
              ${isActive ? 'Đang bật chuông' : 'Đang ẩn'}
            </span>
            <span class="text-xs font-semibold px-2 py-0.5 rounded-md bg-red-50 text-[#DC2626]">${escapeHtml(a.badge || 'Sắp diễn ra')}</span>
            <span class="text-xs text-slate-400">Thứ tự: #${escapeHtml(a.sort_order)}</span>
          </div>
          <h3 class="font-bold text-slate-800 text-sm line-clamp-1">${escapeHtml(a.title)}</h3>
          ${a.event_time ? `<p class="text-xs font-medium text-amber-700 mt-0.5"><i class="fa-regular fa-calendar mr-1"></i>${escapeHtml(a.event_time)}</p>` : ''}
          <p class="text-xs text-slate-500 line-clamp-2 mt-0.5">${escapeHtml(a.summary)}</p>
          <div class="mt-2">
            <label class="inline-flex items-center gap-1.5 text-[11px] font-bold ${isActive ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-slate-600 bg-slate-50 border-slate-200'} border px-2.5 py-1 rounded-lg transition cursor-pointer select-none">
              <input type="checkbox" data-action="toggle-active-announcement" data-id="${safeId}" ${isActive ? 'checked' : ''}
                class="w-3.5 h-3.5 rounded border-amber-400 text-emerald-600 focus:ring-emerald-500 cursor-pointer" />
              <span>Hiện trên chuông</span>
            </label>
          </div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-action="edit-announcement" data-id="${safeId}" title="Sửa thông báo"
            class="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button type="button" data-action="delete-announcement" data-id="${safeId}" title="Xóa thông báo"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function toggleAnnouncementActive(id, isActive, checkboxEl) {
  if (checkboxEl) checkboxEl.disabled = true;
  const { error } = await AnnouncementsAPI.update(id, { is_active: isActive });
  if (checkboxEl) checkboxEl.disabled = false;

  if (error) {
    if (checkboxEl) checkboxEl.checked = !isActive;
    alert('Lỗi cập nhật trạng thái thông báo: ' + error.message);
    return;
  }

  if (String(document.getElementById('edit-announcement-id').value) === String(id)) {
    const chk = document.getElementById('announcement-is-active');
    if (chk) chk.checked = isActive;
  }
  loadAnnouncementsAdmin();
}

async function deleteAnnouncement(id) {
  const item = cachedAnnouncements.find(a => String(a.id) === String(id));
  if (!confirm('Bạn có chắc chắn muốn xóa thông báo sự kiện này?')) return;
  const { error } = await AnnouncementsAPI.delete(id);
  if (error) {
    alert('Lỗi khi xóa thông báo: ' + error.message);
    return;
  }
  if (item?.file_path) {
    await MediaAPI.removeFromSupabase(item.file_path);
  }
  if (document.getElementById('edit-announcement-id').value == id) resetAnnouncementForm();
  loadSystemStats();
  loadAnnouncementsAdmin();
}

document.getElementById('announcements-admin-list')?.addEventListener('change', (e) => {
  const chk = e.target.closest('input[data-action="toggle-active-announcement"]');
  if (!chk) return;
  const id = Number(chk.dataset.id) || chk.dataset.id;
  toggleAnnouncementActive(id, chk.checked, chk);
});

document.getElementById('announcements-admin-list')?.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id) || btn.dataset.id;
  if (btn.dataset.action === 'edit-announcement') startEditAnnouncement(id);
  if (btn.dataset.action === 'delete-announcement') deleteAnnouncement(id);
});

let previewAnnouncementObjectUrl = null;

function openAnnouncementPreview() {
  const modal = document.getElementById('announcement-preview-modal');
  if (!modal) return;

  const badgeVal = (document.getElementById('announcement-badge')?.value || '').trim() || 'Sắp diễn ra';
  const timeVal = buildAnnouncementEventTimeString();
  const titleVal = (document.getElementById('announcement-title')?.value || '').trim();
  const summaryVal = (document.getElementById('announcement-summary')?.value || '').trim();
  const contentVal = (document.getElementById('announcement-content')?.value || '').trim();
  const isActive = Boolean(document.getElementById('announcement-is-active')?.checked);
  const fileInput = document.getElementById('announcement-image');

  if (previewAnnouncementObjectUrl) {
    URL.revokeObjectURL(previewAnnouncementObjectUrl);
    previewAnnouncementObjectUrl = null;
  }

  const file = fileInput?.files?.[0] || null;
  const oldUrl = (document.getElementById('edit-announcement-old-url')?.value || '').trim();
  const imgWrap = document.getElementById('preview-announcement-image');
  if (file) {
    previewAnnouncementObjectUrl = URL.createObjectURL(file);
    const safeBlobUrl = escapeAttrUrl(previewAnnouncementObjectUrl, true);
    imgWrap.innerHTML = safeBlobUrl ? `<img src="${safeBlobUrl}" alt="Poster xem trước" class="w-full max-h-80 object-contain" />` : '';
    imgWrap.classList.remove('hidden');
  } else if (oldUrl) {
    const safeOldUrl = escapeAttrUrl(oldUrl);
    imgWrap.innerHTML = safeOldUrl ? `<img src="${safeOldUrl}" alt="Poster hiện tại" class="w-full max-h-80 object-contain" />` : '';
    imgWrap.classList.remove('hidden');
  } else {
    imgWrap.innerHTML = '';
    imgWrap.classList.add('hidden');
  }

  const statusBadge = document.getElementById('preview-announcement-status');
  statusBadge.textContent = isActive ? 'Đang bật chuông' : 'Đang ẩn';
  statusBadge.className = isActive
    ? 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800'
    : 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-600';

  document.getElementById('preview-announcement-badge').textContent = badgeVal;
  const timeEl = document.getElementById('preview-announcement-time');
  if (timeVal) {
    timeEl.textContent = timeVal;
    timeEl.classList.remove('hidden');
  } else {
    timeEl.classList.add('hidden');
  }

  document.getElementById('preview-announcement-title').textContent = titleVal || '(Chưa nhập tiêu đề)';
  document.getElementById('preview-announcement-summary').textContent = summaryVal || '(Chưa nhập lời mở đầu)';
  document.getElementById('preview-announcement-content').textContent = contentVal || '(Chưa nhập nội dung chi tiết)';

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeAnnouncementPreview() {
  const modal = document.getElementById('announcement-preview-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  if (previewAnnouncementObjectUrl) {
    URL.revokeObjectURL(previewAnnouncementObjectUrl);
    previewAnnouncementObjectUrl = null;
  }
}

function confirmSaveAnnouncementFromPreview() {
  closeAnnouncementPreview();
  document.getElementById('submit-announcement-btn')?.click();
}


