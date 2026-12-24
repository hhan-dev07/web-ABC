// Top Students (Hall of Fame) rendering, level tabs, Supabase sync and detail modal
let topStudentsList = typeof defaultTopStudents !== 'undefined' ? [...defaultTopStudents] : [];
let currentStudentLevel = 'tieu-hoc';

async function fetchTopStudentsFromSupabase() {
  if (typeof StudentsAPI === 'undefined') return;
  try {
    const { data, error } = await StudentsAPI.getAll();
    if (error) {
      // Nếu bảng chưa được tạo trên Supabase, giữ dữ liệu mẫu để trang vẫn hiển thị gọn
      console.warn('Chưa tải được bảng top_students từ Supabase:', error.message);
      return;
    }

    if (Array.isArray(data) && data.length > 0) {
      const dbStudents = data.map(row => ({
        id: 'hs-db-' + row.id,
        level: row.level || 'tieu-hoc',
        name: row.name,
        school: row.school,
        score: row.score,
        scoreLabel: row.score_label,
        achievement: row.achievement || '',
        image: row.image_url || 'https://placehold.co/600x450/FFFBEB/78350F?text=Hoc+Sinh+ABC',
        fallbackImg: 'https://placehold.co/600x450/FFFBEB/78350F?text=Hoc+Sinh+ABC'
      }));

      topStudentsList = dbStudents;
      renderTopStudentsGrid(currentStudentLevel);
    }
  } catch (err) {
    console.warn('Không thể kết nối bảng top_students:', err);
  }
}

function renderTopStudentsGrid(level = 'tieu-hoc') {
  const grid = document.getElementById('top-students-grid');
  if (!grid) return;

  const filtered = topStudentsList.filter(s => s.level === level);
  const meta = (typeof topStudentLevelMeta !== 'undefined' && topStudentLevelMeta[level])
    ? topStudentLevelMeta[level]
    : { label: 'Học sinh' };

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="w-full lg:col-span-4 text-center py-10 bg-[#FFFBEB]/60 rounded-3xl border border-amber-200/70">
        <p class="text-sm font-medium text-[#78350F]">Chưa có dữ liệu học sinh khối ${escapeHtml(meta.label)}. Bạn có thể thêm nhanh trong trang Quản trị (Admin).</p>
      </div>
    `;
    grid.scrollLeft = 0;
    return;
  }

  grid.innerHTML = filtered.map(student => {
    const safeId = escapeHtml(student.id);
    const safeName = escapeHtml(student.name);
    const safeSchool = escapeHtml(student.school);
    const safeScore = escapeHtml(student.score);
    const safeScoreLabel = escapeHtml(student.scoreLabel);
    const safeImg = escapeAttrUrl(student.image);
    const safeFallback = escapeAttrUrl(student.fallbackImg || 'https://placehold.co/600x450/FFFBEB/78350F?text=Hoc+Sinh+ABC');

    return `
      <article
        data-student-id="${safeId}"
        class="shrink-0 snap-start w-[78%] sm:w-[46%] lg:w-auto bg-white rounded-3xl p-3.5 pb-5 border border-slate-200/80 shadow-card hover:shadow-soft hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col"
      >
        <div class="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-amber-50">
          <img
            src="${safeImg || safeFallback}"
            onerror="this.onerror=null;this.src='${safeFallback}';"
            alt="${safeName}"
            class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
          <div
            class="absolute top-0 right-3 w-[56px] pt-2.5 pb-4 px-1 bg-gradient-to-b from-[#DC2626] to-[#B91C1C] text-white text-center shadow-md select-none"
            style="clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%);"
          >
            <span class="block font-display font-extrabold text-[17px] leading-none">${safeScore}</span>
            <span class="block text-[9px] font-bold uppercase tracking-wide mt-1 leading-tight opacity-95">${safeScoreLabel}</span>
          </div>
        </div>

        <div class="pt-4 px-1.5 min-w-0">
          <h4 class="font-display font-extrabold text-lg text-[#451A03] group-hover:text-[#EA580C] transition-colors truncate">${safeName}</h4>
          <p class="text-[11px] font-semibold uppercase tracking-wide text-[#57534E] mt-1 truncate">${safeSchool}</p>
        </div>
      </article>
    `;
  }).join('');

  grid.scrollLeft = 0;
}

function filterTopStudents(level) {
  currentStudentLevel = level;
  document.querySelectorAll('.student-level-tab').forEach(btn => {
    btn.className = 'student-level-tab px-5 sm:px-7 py-2.5 rounded-full text-xs sm:text-sm font-bold text-[#57534E] hover:text-[#78350F] transition-all cursor-pointer whitespace-nowrap';
  });
  const activeBtn = document.getElementById(`student-tab-${level}`);
  if (activeBtn) {
    activeBtn.className = 'student-level-tab px-5 sm:px-7 py-2.5 rounded-full text-xs sm:text-sm font-extrabold bg-white text-[#DC2626] shadow-sm border border-red-100 transition-all cursor-pointer whitespace-nowrap';
  }
  renderTopStudentsGrid(level);
}

function openStudentDetail(studentId) {
  const student = topStudentsList.find(s => String(s.id) === String(studentId));
  if (!student) return;

  const modal = document.getElementById('student-detail-modal');
  const body = document.getElementById('student-detail-body');
  if (!modal || !body) return;

  const meta = (typeof topStudentLevelMeta !== 'undefined' && topStudentLevelMeta[student.level])
    ? topStudentLevelMeta[student.level]
    : { label: student.level };
  const safeImg = escapeAttrUrl(student.image);
  const safeFallback = escapeAttrUrl(student.fallbackImg || 'https://placehold.co/600x450/FFFBEB/78350F?text=Hoc+Sinh+ABC');

  body.innerHTML = `
    <div class="relative aspect-[16/10] w-full overflow-hidden bg-amber-50">
      <img
        src="${safeImg || safeFallback}"
        onerror="this.onerror=null;this.src='${safeFallback}';"
        alt="${escapeHtml(student.name)}"
        class="w-full h-full object-cover object-top"
      />
      <div
        class="absolute top-0 right-5 w-[68px] pt-3 pb-5 px-1 bg-gradient-to-b from-[#DC2626] to-[#B91C1C] text-white text-center shadow-lg"
        style="clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%);"
      >
        <span class="block font-display font-extrabold text-xl leading-none">${escapeHtml(student.score)}</span>
        <span class="block text-[10px] font-bold uppercase tracking-wide mt-1 leading-tight">${escapeHtml(student.scoreLabel)}</span>
      </div>
    </div>
    <div class="p-6 sm:p-8 space-y-3">
      <span class="inline-block px-3 py-1 rounded-full bg-amber-100 text-[#78350F] text-xs font-extrabold uppercase tracking-wide">
        Khối ${escapeHtml(meta.label)}
      </span>
      <h3 class="font-display font-extrabold text-2xl text-[#451A03]">${escapeHtml(student.name)}</h3>
      <p class="text-sm font-semibold text-[#57534E] uppercase tracking-wide">
        <i class="fa-solid fa-school text-[#F97316] mr-1.5"></i>${escapeHtml(student.school)}
      </p>
      ${student.achievement
        ? `<p class="text-sm sm:text-base text-slate-700 leading-relaxed pt-2 border-t border-slate-100 whitespace-pre-line">${escapeHtml(student.achievement)}</p>`
        : ''
      }
      <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
        <button type="button" onclick="closeStudentDetail()" class="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm cursor-pointer">
          Đóng
        </button>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

function closeStudentDetail() {
  const modal = document.getElementById('student-detail-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = '';
}

function initTopStudentsSection() {
  document.getElementById('top-students-grid')?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-student-id]');
    if (card) openStudentDetail(card.dataset.studentId);
  });
  const modal = document.getElementById('student-detail-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeStudentDetail();
    });
  }
  renderTopStudentsGrid(currentStudentLevel);
  fetchTopStudentsFromSupabase();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTopStudentsSection);
} else {
  initTopStudentsSection();
}
