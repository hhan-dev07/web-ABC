// Sources: docs/architecture/home-modules.md#1-danh-sách-module-srcpublic; docs/02_REQUIREMENTS.md#FR-014
import { StudentsAPI } from '../shared/api/students.api.js';
import {
  DEFAULT_STUDENT_FALLBACK_IMG,
  defaultTopStudents,
  normalizeStudentRow,
  topStudentLevelMeta
} from '../shared/data/fallback-students.data.js';
import { closeModal, escapeAttr, escapeHtml, openModal } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';
import { animateActivePill, animateCardsEntrance, animateModalOpen } from './animations.js';

const ACTIVE_TAB_CLASS =
  'student-level-tab px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium bg-[#1F1610] text-white transition-colors cursor-pointer whitespace-nowrap';
const INACTIVE_TAB_CLASS =
  'student-level-tab px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium bg-[#FAF8F4] text-[#5C5147] border border-[#E7DFD3] hover:text-[#1F1610] transition-colors cursor-pointer whitespace-nowrap';

let topStudentsList = [...defaultTopStudents];
let currentStudentLevel = 'all';
let studentModalEl = null;

function renderTopStudentsGrid() {
  const grid = document.getElementById('top-students-grid');
  if (!grid) return;

  const filtered = currentStudentLevel === 'all'
    ? topStudentsList
    : topStudentsList.filter((student) => student.level === currentStudentLevel);

  if (filtered.length === 0) {
    const label = topStudentLevelMeta[currentStudentLevel]?.label || 'học sinh';
    grid.innerHTML = `
      <div class="w-full shrink-0 lg:col-span-3 text-center py-10 px-6 bg-[#FAF8F4] rounded-2xl border border-[#E7DFD3]">
        <p class="text-sm text-[#5C5147]">Chưa có hồ sơ học sinh tiêu biểu khối <strong class="text-[#1F1610]">${escapeHtml(label)}</strong>.</p>
      </div>
    `;
    grid.scrollLeft = 0;
    return;
  }

  grid.innerHTML = filtered
    .map((student) => {
      const levelLabel = topStudentLevelMeta[student.level]?.label || 'Học viên';
      const safeFallback = isSafeUrl(student.fallbackImg) ? student.fallbackImg : DEFAULT_STUDENT_FALLBACK_IMG;
      const safeImg = isSafeUrl(student.image) ? student.image : safeFallback;

      return `
        <article
          data-student-id="${escapeAttr(student.id)}"
          role="button"
          tabindex="0"
          class="shrink-0 snap-start w-[82%] sm:w-[46%] lg:w-auto bg-[#FAF8F4] rounded-2xl overflow-hidden border border-[#E7DFD3] hover:shadow-soft transition-shadow duration-300 cursor-pointer group flex flex-col focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
        >
          <div class="relative aspect-[4/3] w-full overflow-hidden bg-[#F3EDE2]">
            <img
              src="${escapeAttr(safeImg)}"
              data-fallback-src="${escapeAttr(safeFallback)}"
              alt="${escapeAttr(student.name)}"
              class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
            />
            <div
              class="absolute top-0 right-4 w-[62px] pt-2.5 pb-4 px-1 bg-[#C2410C] text-white text-center shadow-md select-none"
              style="clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 85%, 0 100%);"
            >
              <span class="block font-serif font-semibold text-[18px] leading-none tabular-nums">${escapeHtml(student.score)}</span>
              <span class="block text-[9px] font-semibold uppercase tracking-wide mt-1 leading-tight opacity-95">${escapeHtml(student.scoreLabel)}</span>
            </div>
          </div>

          <div class="p-5 flex-1 flex flex-col justify-between">
            <div>
              <p class="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#C2410C] mb-1.5">Khối ${escapeHtml(levelLabel)}</p>
              <h4 class="font-serif font-semibold text-[19px] text-[#1F1610] group-hover:text-[#C2410C] transition-colors leading-snug">
                ${escapeHtml(student.name)}
              </h4>
              <p class="text-xs text-[#5C5147] mt-1.5 line-clamp-1">${escapeHtml(student.school)}</p>
            </div>

            <div class="pt-4 mt-4 border-t border-[#E7DFD3] flex items-center justify-between text-xs font-semibold text-[#1F1610] group-hover:text-[#C2410C] transition-colors">
              <span>Xem thành tích</span>
              <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-0.5 transition-transform"></i>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  grid.scrollLeft = 0;
  animateCardsEntrance(grid);
}

export function filterTopStudents(level) {
  const nextLevel = level && (level === 'all' || Object.hasOwn(topStudentLevelMeta, level))
    ? level
    : 'all';
  currentStudentLevel = nextLevel;

  document.querySelectorAll('.student-level-tab').forEach((btn) => {
    btn.className = INACTIVE_TAB_CLASS;
  });
  const activeBtn = document.getElementById(`student-tab-${currentStudentLevel}`);
  if (activeBtn) {
    activeBtn.className = ACTIVE_TAB_CLASS;
    animateActivePill(activeBtn);
  }
  renderTopStudentsGrid();
}

export function openStudentDetail(studentId) {
  const student = topStudentsList.find((item) => String(item.id) === String(studentId));
  if (!student || !studentModalEl) return;

  const body = document.getElementById('student-detail-body');
  if (!body) return;

  const levelLabel = topStudentLevelMeta[student.level]?.label || student.level;
  const safeFallback = isSafeUrl(student.fallbackImg) ? student.fallbackImg : DEFAULT_STUDENT_FALLBACK_IMG;
  const safeImg = isSafeUrl(student.image) ? student.image : safeFallback;

  body.innerHTML = `
    <div class="relative aspect-[16/10] w-full overflow-hidden bg-[#F3EDE2]">
      <img
        src="${escapeAttr(safeImg)}"
        data-fallback-src="${escapeAttr(safeFallback)}"
        alt="${escapeAttr(student.name)}"
        class="w-full h-full object-cover object-top"
      />
      <div
        class="absolute top-0 right-5 w-[72px] pt-3 pb-5 px-1 bg-[#C2410C] text-white text-center shadow-lg select-none"
        style="clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 85%, 0 100%);"
      >
        <span class="block font-serif font-semibold text-xl leading-none tabular-nums">${escapeHtml(student.score)}</span>
        <span class="block text-[9.5px] font-semibold uppercase tracking-wide mt-1 leading-tight">${escapeHtml(student.scoreLabel)}</span>
      </div>
    </div>

    <div class="p-6 sm:p-8 space-y-3.5">
      <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C2410C]">
        Bảng vàng · Khối ${escapeHtml(levelLabel)}
      </p>
      <h3 class="font-serif font-semibold text-2xl sm:text-3xl text-[#1F1610] leading-tight">
        ${escapeHtml(student.name)}
      </h3>
      <p class="text-sm text-[#5C5147] flex items-center gap-2">
        <i class="fa-solid fa-school text-[#C2410C] text-xs"></i>
        <span>${escapeHtml(student.school)}</span>
      </p>
      ${student.achievement
        ? `<p class="text-sm sm:text-[15px] text-[#5C5147] leading-relaxed pt-3 border-t border-[#E7DFD3] whitespace-pre-line">${escapeHtml(student.achievement)}</p>`
        : ''
      }
      <div class="pt-4 border-t border-[#E7DFD3] flex flex-wrap items-center justify-between gap-3">
        <a href="#dang-ky-form" data-action="close-student-modal" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C2410C] hover:bg-[#EA580C] text-white font-semibold text-sm transition-colors">
          <span>Đăng ký đánh giá đầu vào</span>
          <i class="fa-solid fa-arrow-right text-xs"></i>
        </a>
        <button type="button" data-action="close-student-modal" class="px-4 py-2.5 rounded-full bg-[#FAF8F4] hover:bg-[#F3EDE2] text-[#1F1610] border border-[#E7DFD3] font-medium text-sm transition-colors cursor-pointer">
          Đóng
        </button>
      </div>
    </div>
  `;

  openModal(studentModalEl);
  document.body.style.overflow = 'hidden';
  animateModalOpen(studentModalEl);
}

export function closeStudentDetail() {
  if (!studentModalEl || studentModalEl.classList.contains('hidden')) return;
  const body = document.getElementById('student-detail-body');
  if (body) body.innerHTML = '';
  closeModal(studentModalEl);
  document.body.style.overflow = '';
}

async function fetchTopStudents() {
  try {
    const { data, error } = await StudentsAPI.getAll();
    if (error) {
      console.warn('[students] Falling back to sample top students:', error.message);
      topStudentsList = [...defaultTopStudents];
      return;
    }

    if (Array.isArray(data) && data.length > 0) {
      topStudentsList = data.map(normalizeStudentRow);
      renderTopStudentsGrid();
    }
  } catch (err) {
    console.warn('[students] Network error, falling back to sample top students:', err);
    topStudentsList = [...defaultTopStudents];
  }
}

export function initStudents() {
  studentModalEl = document.getElementById('student-detail-modal');

  document.addEventListener('click', (event) => {
    const tabBtn = event.target.closest('[data-student-level]');
    if (tabBtn) {
      filterTopStudents(tabBtn.dataset.studentLevel);
      return;
    }

    const card = event.target.closest('[data-student-id]');
    if (card) {
      openStudentDetail(card.dataset.studentId);
      return;
    }

    const closeBtn = event.target.closest('[data-action="close-student-modal"]');
    if (closeBtn) {
      closeStudentDetail();
      return;
    }

    if (studentModalEl && event.target === studentModalEl) {
      closeStudentDetail();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const card = event.target.closest?.('[data-student-id]');
    if (card && card.getAttribute('role') === 'button') {
      event.preventDefault();
      openStudentDetail(card.dataset.studentId);
    }
  });

  renderTopStudentsGrid();
  fetchTopStudents();
}
