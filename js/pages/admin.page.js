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

let cachedPosts = [];
let cachedTeachers = [];
let currentMfaFactorId = null;

function switchAdminTab(tabName) {
  const btnNews = document.getElementById('admin-tab-news');
  const btnTeachers = document.getElementById('admin-tab-teachers');
  const panelNews = document.getElementById('panel-news');
  const panelTeachers = document.getElementById('panel-teachers');

  const activeClass = 'flex-1 min-w-[200px] py-3 px-4 rounded-xl font-bold text-sm bg-amber-500 text-white shadow-sm flex items-center justify-center gap-2 transition cursor-pointer';
  const inactiveClass = 'flex-1 min-w-[200px] py-3 px-4 rounded-xl font-bold text-sm bg-amber-50/70 hover:bg-amber-100 text-amber-900 flex items-center justify-center gap-2 transition cursor-pointer';

  if (tabName === 'teachers') {
    btnTeachers.className = activeClass;
    btnNews.className = inactiveClass;
    panelNews.classList.add('hidden');
    panelNews.classList.remove('grid');
    panelTeachers.classList.remove('hidden');
    panelTeachers.classList.add('grid');
    loadTeachersAdmin();
  } else {
    btnNews.className = activeClass;
    btnTeachers.className = inactiveClass;
    panelTeachers.classList.add('hidden');
    panelTeachers.classList.remove('grid');
    panelNews.classList.remove('hidden');
    panelNews.classList.add('grid');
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
    await Promise.all([loadSystemStats(), loadPosts(), loadTeachersAdmin()]);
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
  const [{ data, error }, { count: teacherCount }] = await Promise.all([
    NewsAPI.getSystemStats(),
    TeachersAPI.count()
  ]);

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

  document.getElementById('total-posts-text').textContent = `${data.total_posts} bài • ${teacherCount || 0} giáo viên`;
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

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý & lưu...';
  progressWrap.classList.add('hidden');

  try {
    let mediaUrl = externalUrl || oldUrl;
    let filePath = externalUrl ? null : oldPath;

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

        await MediaAPI.removeFromSupabase(oldPath);
        filePath = null;

        statusEl.textContent = `Đã tải video lên Cloudinary thành công (${sizeMB} MB)!`;
        statusEl.classList.remove('hidden');
      } else {
        const uploaded = await MediaAPI.uploadImageToSupabase(selectedFile, category);
        statusEl.textContent = `Đã nén ảnh: ${uploaded.originalKB} KB → ${uploaded.compressedKB} KB (WebP)`;
        statusEl.classList.remove('hidden');

        await MediaAPI.removeFromSupabase(oldPath);
        mediaUrl = uploaded.publicUrl;
        filePath = uploaded.filePath;
      }
    } else if (externalUrl && oldPath) {
      await MediaAPI.removeFromSupabase(oldPath);
    }

    const payload = { category, title, summary, content, author, media_url: mediaUrl, file_path: filePath };
    const { error } = editId ? await NewsAPI.update(editId, payload) : await NewsAPI.create(payload);
    if (error) throw error;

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
    listEl.innerHTML = `<p class="text-sm text-red-500">Lỗi tải dữ liệu: ${error.message}</p>`;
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
    const safePath = post.file_path ? `'${post.file_path}'` : 'null';
    const isVideoUrl = post.media_url && (/\/video\/upload\//i.test(post.media_url) || /\.(mp4|webm|mov)(\?|$)/i.test(post.media_url));

    let thumbHtml = `<div class="w-20 h-20 rounded-lg bg-amber-50 text-amber-400 flex items-center justify-center flex-shrink-0"><i class="fa-solid fa-newspaper text-2xl"></i></div>`;
    if (isVideoUrl) {
      thumbHtml = `<div class="w-20 h-20 rounded-lg bg-slate-900 text-amber-400 flex flex-col items-center justify-center flex-shrink-0 text-xs font-bold gap-1"><i class="fa-solid fa-circle-play text-2xl"></i><span>VIDEO</span></div>`;
    } else if (post.media_url) {
      thumbHtml = `<img src="${post.media_url}" alt="" class="w-20 h-20 object-cover rounded-lg flex-shrink-0 bg-slate-100" onerror="this.style.display='none'" />`;
    }

    return `
      <div class="p-4 rounded-xl border border-slate-200 hover:border-amber-300 transition flex gap-3.5 items-start">
        ${thumbHtml}
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap mb-1">
            <span class="text-xs font-semibold px-2 py-0.5 rounded-md ${cat.badge}">${cat.text}</span>
            <span class="text-xs text-slate-400">${dateStr} • ${post.author}</span>
          </div>
          <h3 class="font-bold text-slate-800 text-sm line-clamp-1">${post.title}</h3>
          <p class="text-xs text-slate-500 line-clamp-2 mt-0.5">${post.summary}</p>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button onclick="startEditPost(${post.id})" title="Sửa bài viết"
            class="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button onclick="deletePost(${post.id}, ${safePath})" title="Xóa bài viết"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function deletePost(id, filePath) {
  if (!confirm('Bạn có chắc chắn muốn xóa bài viết này?')) return;
  await MediaAPI.removeFromSupabase(filePath);
  const { error } = await NewsAPI.delete(id);
  if (error) {
    alert('Lỗi khi xóa bài: ' + error.message);
  } else {
    if (document.getElementById('edit-post-id').value == id) resetPostForm();
    loadSystemStats();
    loadPosts();
  }
}

// ==================== QUẢN LÝ ĐỘI NGŨ GIÁO VIÊN ====================
function startEditTeacher(id) {
  const t = cachedTeachers.find(item => item.id === id);
  if (!t) return;

  document.getElementById('edit-teacher-id').value = t.id;
  document.getElementById('edit-teacher-old-url').value = t.image_url || '';
  document.getElementById('edit-teacher-old-path').value = t.file_path || '';

  document.getElementById('teacher-category').value = t.category || 'chu-dep';
  document.getElementById('teacher-sort').value = t.sort_order ?? 10;
  document.getElementById('teacher-name').value = t.name;
  document.getElementById('teacher-subject-label').value = t.subject_label;
  document.getElementById('teacher-badge').value = t.badge;
  document.getElementById('teacher-degree').value = t.degree;
  document.getElementById('teacher-summary').value = t.summary;
  document.getElementById('teacher-bio').value = t.bio;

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
  document.getElementById('teacher-edit-image-hint').classList.add('hidden');
  document.getElementById('teacher-compress-status').classList.add('hidden');
  document.getElementById('teacher-form-heading').innerHTML = '<i class="fa-solid fa-user-plus text-amber-500"></i> Thêm Giáo Viên Mới';
  document.getElementById('submit-teacher-btn').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu hồ sơ giáo viên';
  document.getElementById('cancel-edit-teacher-btn').classList.add('hidden');
}

document.getElementById('teacher-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('submit-teacher-btn');
  const statusEl = document.getElementById('teacher-compress-status');

  const editId = document.getElementById('edit-teacher-id').value;
  const oldUrl = document.getElementById('edit-teacher-old-url').value || null;
  const oldPath = document.getElementById('edit-teacher-old-path').value || null;

  const category = document.getElementById('teacher-category').value;
  const sort_order = parseInt(document.getElementById('teacher-sort').value, 10) || 10;
  const name = document.getElementById('teacher-name').value.trim();
  const subject_label = document.getElementById('teacher-subject-label').value.trim();
  const badge = document.getElementById('teacher-badge').value.trim();
  const degree = document.getElementById('teacher-degree').value.trim();
  const summary = document.getElementById('teacher-summary').value.trim();
  const bio = document.getElementById('teacher-bio').value.trim();
  const imageFile = document.getElementById('teacher-image').files[0];

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu hồ sơ...';

  try {
    let image_url = oldUrl;
    let file_path = oldPath;

    if (imageFile) {
      const uploaded = await MediaAPI.uploadImageToSupabase(imageFile, 'teachers', 900, 0.85);
      statusEl.textContent = `Đã nén ảnh chân dung: ${uploaded.originalKB} KB → ${uploaded.compressedKB} KB (WebP)`;
      statusEl.classList.remove('hidden');

      await MediaAPI.removeFromSupabase(oldPath);
      image_url = uploaded.publicUrl;
      file_path = uploaded.filePath;
    }

    const payload = { category, sort_order, name, subject_label, badge, degree, summary, bio, image_url, file_path };
    const { error } = editId ? await TeachersAPI.update(editId, payload) : await TeachersAPI.create(payload);
    if (error) throw error;

    alert(editId ? 'Cập nhật hồ sơ giáo viên thành công!' : 'Thêm giáo viên mới thành công!');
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
    listEl.innerHTML = `<p class="text-sm text-red-500">Lỗi tải danh sách giáo viên: ${error.message}</p>`;
    return;
  }

  cachedTeachers = data || [];
  if (cachedTeachers.length === 0) {
    listEl.innerHTML = `<p class="text-sm text-slate-400 text-center py-8">Chưa có giáo viên nào được thêm trên hệ thống.</p>`;
    return;
  }

  listEl.innerHTML = cachedTeachers.map((t) => {
    const cat = TEACHER_CAT_LABELS[t.category] || { text: t.category, badge: 'bg-slate-100 text-slate-700' };
    const safePath = t.file_path ? `'${t.file_path}'` : 'null';

    return `
      <div class="p-4 rounded-xl border border-slate-200 hover:border-amber-300 transition flex gap-3.5 items-start">
        ${t.image_url
          ? `<img src="${t.image_url}" alt="${t.name}" class="w-16 h-20 object-cover object-top rounded-lg flex-shrink-0 bg-amber-50 border border-amber-100" onerror="this.style.display='none'" />`
          : `<div class="w-16 h-20 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center flex-shrink-0"><i class="fa-solid fa-user-tie text-2xl"></i></div>`
        }
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap mb-1">
            <span class="text-xs font-semibold px-2 py-0.5 rounded-md ${cat.badge}">${cat.text}</span>
            <span class="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">${t.badge}</span>
            <span class="text-xs text-slate-400">Thứ tự: #${t.sort_order}</span>
          </div>
          <h3 class="font-bold text-slate-800 text-sm">${t.name}</h3>
          <p class="text-xs font-medium text-amber-700 mt-0.5">${t.subject_label} • ${t.degree}</p>
          <p class="text-xs text-slate-500 line-clamp-2 mt-1">${t.summary}</p>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button onclick="startEditTeacher(${t.id})" title="Sửa hồ sơ giáo viên"
            class="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button onclick="deleteTeacher(${t.id}, ${safePath})" title="Xóa giáo viên"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function deleteTeacher(id, filePath) {
  if (!confirm('Bạn có chắc chắn muốn xóa hồ sơ giáo viên này?')) return;
  await MediaAPI.removeFromSupabase(filePath);
  const { error } = await TeachersAPI.delete(id);
  if (error) {
    alert('Lỗi khi xóa giáo viên: ' + error.message);
  } else {
    if (document.getElementById('edit-teacher-id').value == id) resetTeacherForm();
    loadSystemStats();
    loadTeachersAdmin();
  }
}

async function exportBackupJSON() {
  const [newsRes, teachersRes] = await Promise.all([NewsAPI.getAll(), TeachersAPI.getAll()]);
  if (newsRes.error || teachersRes.error) return alert('Không thể tải dữ liệu sao lưu.');

  const backupPayload = {
    exported_at: new Date().toISOString(),
    news_posts: newsRes.data,
    teachers: teachersRes.data
  };

  const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-trungtam-abc-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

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

  // 1. Ưu tiên ảnh hoặc video đang chọn từ máy tính
  if (file) {
    previewMediaObjectUrl = URL.createObjectURL(file);
    if (file.type.startsWith("image/")) {
      return `<img src="${previewMediaObjectUrl}" alt="Ảnh xem trước" class="w-full max-h-96 object-cover" />`;
    }
    if (file.type.startsWith("video/")) {
      return `<video src="${previewMediaObjectUrl}" controls class="w-full max-h-96 bg-black"></video>`;
    }
    return `<p class="p-4 text-xs text-slate-600">Tệp đã chọn: <strong>${file.name}</strong></p>`;
  }

  // 2. Nếu không chọn file thì kiểm tra link YouTube
  const ytEmbed = getYouTubeEmbedUrl(externalUrl);
  if (ytEmbed) {
    return `<div class="aspect-video w-full"><iframe src="${ytEmbed}" class="w-full h-full" allowfullscreen></iframe></div>`;
  }

  // 3. Link ngoài khác (Google Drive, v.v.)
  if (externalUrl) {
    return `<p class="p-4 text-xs text-slate-600 break-all">Link đính kèm: <a href="${externalUrl}" target="_blank" rel="noopener noreferrer" class="text-amber-700 underline">${externalUrl}</a></p>`;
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
  const avatarEl = document.getElementById("preview-teacher-avatar");
  if (file) {
    previewTeacherObjectUrl = URL.createObjectURL(file);
    avatarEl.innerHTML = `<img src="${previewTeacherObjectUrl}" alt="Ảnh xem trước" class="w-full h-full object-cover object-top" />`;
  } else {
    avatarEl.innerHTML = `<i class="fa-solid fa-user-tie text-3xl text-amber-400"></i>`;
  }

  document.getElementById("preview-teacher-category").textContent = catText;
  document.getElementById("preview-teacher-sort").textContent = `Thứ tự: #${sortVal}`;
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
  const avatarEl = document.getElementById("preview-teacher-avatar");
  if (file) {
    previewTeacherObjectUrl = URL.createObjectURL(file);
    avatarEl.innerHTML = `<img src="${previewTeacherObjectUrl}" alt="Ảnh xem trước" class="w-full h-full object-cover object-top" />`;
  } else {
    avatarEl.innerHTML = `<i class="fa-solid fa-user-tie text-3xl text-amber-400"></i>`;
  }

  document.getElementById("preview-teacher-category").textContent = catText;
  document.getElementById("preview-teacher-sort").textContent = `Thứ tự: #${sortVal}`;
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


