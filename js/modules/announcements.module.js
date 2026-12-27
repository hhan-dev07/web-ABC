// Notification bell & promotional event modal controller for index.html
let activeAnnouncements = [];

async function fetchAnnouncementsFromSupabase() {
  if (typeof AnnouncementsAPI === 'undefined') return;
  try {
    const { data, error } = await AnnouncementsAPI.getAll(true);
    if (error) {
      console.warn('Chưa tải được bảng announcements:', error.message);
      renderAnnouncementBellUI();
      return;
    }
    activeAnnouncements = Array.isArray(data) ? data : [];
    renderAnnouncementBellUI();
  } catch (err) {
    console.warn('Không thể kết nối bảng announcements:', err);
    renderAnnouncementBellUI();
  }
}

function renderAnnouncementBellUI() {
  const badge = document.getElementById('announcement-bell-badge');
  const icon = document.getElementById('announcement-bell-icon');
  const listEl = document.getElementById('announcement-dropdown-list');

  const count = activeAnnouncements.length;
  if (badge) {
    if (count > 0) {
      badge.textContent = count > 9 ? '9+' : String(count);
      badge.classList.remove('hidden');
      badge.classList.add('flex');
    } else {
      badge.classList.add('hidden');
      badge.classList.remove('flex');
    }
  }

  if (icon) {
    icon.classList.toggle('bell-ring-anim', count > 0);
  }

  if (!listEl) return;
  if (count === 0) {
    listEl.innerHTML = `
      <div class="p-6 text-center space-y-1.5">
        <i class="fa-regular fa-bell-slash text-2xl text-amber-300"></i>
        <p class="text-xs font-medium text-slate-500">Hiện chưa có thông báo sự kiện sắp diễn ra.</p>
      </div>
    `;
    return;
  }

  listEl.innerHTML = activeAnnouncements.map(item => {
    const safeId = escapeHtml(item.id);
    const safeImg = escapeAttrUrl(item.image_url);
    return `
      <button type="button" data-announcement-id="${safeId}"
        class="w-full text-left p-3.5 hover:bg-amber-50/80 transition flex items-start gap-3 border-b border-slate-100 last:border-b-0 cursor-pointer">
        <div class="w-14 h-14 rounded-xl overflow-hidden bg-amber-50 border border-amber-200/70 shrink-0 flex items-center justify-center">
          ${safeImg
            ? `<img src="${safeImg}" alt="${escapeHtml(item.title)}" class="w-full h-full object-cover" onerror="this.style.display='none'" />`
            : `<i class="fa-solid fa-bullhorn text-lg text-[#F97316]"></i>`
          }
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap mb-0.5">
            <span class="inline-block px-2 py-0.5 rounded-full bg-red-100 text-[#DC2626] text-[10px] font-bold uppercase tracking-wide">${escapeHtml(item.badge || 'Sắp diễn ra')}</span>
          </div>
          <p class="font-display font-bold text-xs sm:text-[13px] text-[#451A03] line-clamp-2 leading-snug">${escapeHtml(item.title)}</p>
          ${item.event_time ? `<p class="text-[11px] text-slate-500 mt-1 truncate"><i class="fa-regular fa-calendar text-[#F97316] mr-1"></i>${escapeHtml(item.event_time)}</p>` : ''}
        </div>
      </button>
    `;
  }).join('');
}

function closeAnnouncementDropdown() {
  const dropdown = document.getElementById('announcement-dropdown');
  if (dropdown) dropdown.classList.add('hidden');
}

function toggleAnnouncementBell() {
  const dropdown = document.getElementById('announcement-dropdown');
  if (!dropdown) return;

  // Nếu chỉ có đúng 1 thông báo đang bật -> bấm chuông mở thẳng bài viết quảng cáo luôn
  if (activeAnnouncements.length === 1) {
    closeAnnouncementDropdown();
    openAnnouncementModal(activeAnnouncements[0].id);
    return;
  }

  dropdown.classList.toggle('hidden');
}

function openAnnouncementModal(id) {
  const item = activeAnnouncements.find(a => String(a.id) === String(id)) || activeAnnouncements[0];
  if (!item) return;

  closeAnnouncementDropdown();

  const modal = document.getElementById('announcement-modal');
  const body = document.getElementById('announcement-modal-body');
  if (!modal || !body) return;

  const safeImg = escapeAttrUrl(item.image_url);

  const paragraphs = String(item.content || '')
    .split(/\r?\n/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => `<p class="text-sm sm:text-[15px] text-slate-700 leading-relaxed">${escapeHtml(p)}</p>`)
    .join('');

  body.innerHTML = `
    ${safeImg ? `
      <div class="relative w-full bg-gradient-to-b from-amber-50 to-orange-50/40 overflow-hidden flex items-center justify-center border-b border-amber-100">
        <img src="${safeImg}" alt="${escapeHtml(item.title)}" class="w-full max-h-[55vh] object-contain mx-auto" />
      </div>
    ` : ''}

    <div class="p-6 sm:p-8 space-y-4">
      <div class="flex flex-wrap items-center gap-2">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-[#DC2626] text-xs font-extrabold uppercase tracking-wide">
          <i class="fa-solid fa-bullhorn text-[11px]"></i>
          <span>${escapeHtml(item.badge || 'Sắp diễn ra')}</span>
        </span>
        ${item.event_time ? `
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-[#78350F] text-xs font-semibold">
            <i class="fa-regular fa-calendar-check text-[#F97316]"></i>
            <span>${escapeHtml(item.event_time)}</span>
          </span>
        ` : ''}
      </div>

      <h3 class="font-display font-extrabold text-xl sm:text-2xl lg:text-[26px] text-[#451A03] leading-snug">
        ${escapeHtml(item.title)}
      </h3>

      ${item.summary ? `
        <p class="text-sm sm:text-base font-semibold text-[#78350F] bg-amber-50/80 border-l-4 border-[#F97316] rounded-r-2xl px-4 py-3 leading-relaxed">
          ${escapeHtml(item.summary)}
        </p>
      ` : ''}

      <div class="space-y-3 pt-1">
        ${paragraphs}
      </div>

      <div class="pt-5 mt-4 border-t border-amber-100 flex flex-wrap items-center justify-between gap-3">
        <a href="https://zalo.me/0903932858" target="_blank" rel="noopener noreferrer"
          class="inline-flex items-center gap-2 bg-[#0068FF] hover:bg-[#0054CC] text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition">
          <span class="w-4 h-4 rounded-full bg-white text-[#0068FF] text-[9px] font-extrabold flex items-center justify-center">Z</span>
          <span>Nhắn Zalo tư vấn</span>
        </a>

        <button type="button" onclick="closeAnnouncementModal()"
          class="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm transition cursor-pointer">
          Đóng
        </button>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

function closeAnnouncementModal() {
  const modal = document.getElementById('announcement-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = '';
}

function initAnnouncementsSection() {
  document.getElementById('announcement-dropdown-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-announcement-id]');
    if (btn) openAnnouncementModal(btn.dataset.announcementId);
  });

  document.addEventListener('click', (e) => {
    const wrap = document.getElementById('announcement-bell-wrap');
    if (wrap && !wrap.contains(e.target)) {
      closeAnnouncementDropdown();
    }
  });

  const modal = document.getElementById('announcement-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeAnnouncementModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAnnouncementDropdown();
      closeAnnouncementModal();
    }
  });

  fetchAnnouncementsFromSupabase();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAnnouncementsSection);
} else {
  initAnnouncementsSection();
}
