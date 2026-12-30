// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-002; origin/huuandev:js/pages/home.page.js
import { programData } from '../shared/data/programs.data.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';
import { animateActivePill, animateTabSwap } from './animations.js';
import { openChatForProgram } from './chatbox.js';

const ACTIVE_TAB_CLASS =
  'tab-btn tab-btn-active whitespace-nowrap px-3 sm:px-4 xl:px-3 py-2 sm:py-2.5 rounded-xl xl:rounded-full font-sans font-bold text-xs sm:text-sm bg-white text-[#DC2626] shadow-sm border border-slate-200/80 transition-all flex items-center justify-center gap-1.5 cursor-pointer';
const INACTIVE_TAB_CLASS =
  'tab-btn whitespace-nowrap px-3 sm:px-4 xl:px-3 py-2 sm:py-2.5 rounded-xl xl:rounded-full font-sans font-semibold text-xs sm:text-sm text-slate-500 hover:text-[#451A03] border border-transparent transition-all flex items-center justify-center gap-1.5 cursor-pointer';

let activePrograms = programData;
let currentProgramKey = 'luyen-chu';
let currentTalentSubKey = 'co-vua';

export function applyProgramsData(mergedPrograms) {
  if (!mergedPrograms || typeof mergedPrograms !== 'object') return;
  activePrograms = mergedPrograms;
  switchProgramTab(currentProgramKey, currentTalentSubKey);
}

function formatProgramDurationHTML(durationRaw) {
  const parts = String(durationRaw || '')
    .split(/<br\s*\/?>/i)
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length <= 1) {
    const text = parts[0] || '';
    const formatted = text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
    return `<p class="text-sm font-semibold text-slate-800 mt-1.5 leading-snug">${escapeHtml(formatted)}</p>`;
  }

  return `
    <div class="mt-2 space-y-1.5">
      ${parts
        .map((line) => {
          const colonIdx = line.indexOf(':');
          if (colonIdx > 0) {
            const dayLabel = escapeHtml(line.slice(0, colonIdx).trim());
            const timeVal = escapeHtml(line.slice(colonIdx + 1).trim());
            return `
              <div class="flex items-start justify-between gap-2 bg-white/90 border border-[#FDE68A]/80 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs">
                <span class="font-extrabold text-[#451A03] shrink-0">${dayLabel}</span>
                <span class="font-semibold text-slate-700 text-right">${timeVal}</span>
              </div>
            `;
          }
          return `<p class="text-xs font-semibold text-slate-700">${escapeHtml(line)}</p>`;
        })
        .join('')}
    </div>
  `;
}

function renderProgramOutcomesHTML(outcomes) {
  if (!Array.isArray(outcomes) || outcomes.length === 0) return '';
  const isOdd = outcomes.length % 2 === 1;

  return `
    <div class="flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-2.5 pb-1 -mx-1 px-1 no-scrollbar sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 sm:overflow-visible">
      ${outcomes
        .map((item, idx) => {
          const raw = String(item || '').trim();
          const colonIdx = raw.indexOf(':');
          const spanClass = isOdd && idx === outcomes.length - 1 ? 'sm:col-span-2' : '';

          if (colonIdx > 0 && colonIdx <= 36) {
            const heading = escapeHtml(raw.slice(0, colonIdx).trim());
            const detail = escapeHtml(raw.slice(colonIdx + 1).trim());
            return `
              <div class="shrink-0 snap-start w-[78%] sm:w-auto ${spanClass} bg-slate-50/90 hover:bg-amber-50/50 border border-slate-200/80 hover:border-[#FDE68A] rounded-2xl p-3 sm:p-3.5 transition-colors flex items-start gap-2.5">
                <span class="w-5 h-5 rounded-full bg-emerald-100 text-[#43A047] flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                  <i class="fa-solid fa-check"></i>
                </span>
                <div class="min-w-0">
                  <p class="font-display font-extrabold text-[13px] text-[#451A03] leading-snug">${heading}</p>
                  <p class="text-xs text-slate-600 mt-0.5 leading-relaxed">${detail}</p>
                </div>
              </div>
            `;
          }

          return `
            <div class="shrink-0 snap-start w-[78%] sm:w-auto ${spanClass} bg-slate-50/90 hover:bg-amber-50/50 border border-slate-200/80 hover:border-[#FDE68A] rounded-2xl p-3 sm:p-3.5 transition-colors flex items-start gap-2.5">
              <span class="w-5 h-5 rounded-full bg-emerald-100 text-[#43A047] flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                <i class="fa-solid fa-check"></i>
              </span>
              <p class="text-xs sm:text-[13px] text-slate-700 leading-relaxed min-w-0">${escapeHtml(raw)}</p>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderProgramCardHTML(data, subTabsHtml = '') {
  const safeFallback = isSafeUrl(data.fallbackImg) ? data.fallbackImg : '';
  const safeImage = isSafeUrl(data.image) ? data.image : safeFallback;
  const fallbackAttr = safeFallback ? ` data-fallback-src="${escapeAttr(safeFallback)}"` : '';
  const safeTitle = escapeHtml(data.title);
  const badgeClass = data.badgeClass || 'bg-emerald-50 text-[#43A047] border-emerald-200';
  const badgeText = escapeHtml(data.badge || 'Chương trình Trung Tâm ABC');
  const isFullFrame = Boolean(data.fullFrame);

  const mobileMediaHtml = isFullFrame
    ? `
      <div class="lg:hidden space-y-3">
        <div class="w-full rounded-2xl overflow-hidden bg-amber-50/70 border border-amber-200/80 shadow-sm">
          <img src="${escapeAttr(safeImage)}"${fallbackAttr} alt="${safeTitle}" class="w-full h-auto object-contain" />
        </div>
        <div class="space-y-1.5">
          <span class="inline-block px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full border text-[11px] sm:text-xs font-bold leading-snug ${badgeClass}">
            ${badgeText}
          </span>
          <h3 class="font-display font-extrabold text-lg sm:text-2xl text-[#451A03] leading-snug">${safeTitle}</h3>
        </div>
      </div>
      <div class="hidden lg:block space-y-2.5">
        <span class="inline-block px-3 py-1 rounded-full border text-xs font-bold leading-snug ${badgeClass}">
          ${badgeText}
        </span>
        <h3 class="font-display font-extrabold text-3xl text-[#451A03] leading-snug">${safeTitle}</h3>
      </div>
    `
    : `
      <div class="flex items-start gap-3.5 sm:gap-4 lg:block space-y-0 lg:space-y-2.5">
        <div class="lg:hidden relative w-28 h-28 sm:w-36 sm:h-28 shrink-0 rounded-2xl overflow-hidden bg-amber-50 border border-amber-200/80 shadow-sm">
          <img src="${escapeAttr(safeImage)}"${fallbackAttr} alt="${safeTitle}" class="w-full h-full object-cover object-top" />
        </div>
        <div class="min-w-0 flex-1 space-y-1.5 sm:space-y-2">
          <span class="inline-block px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full border text-[11px] sm:text-xs font-bold leading-snug ${badgeClass}">
            ${badgeText}
          </span>
          <h3 class="font-display font-extrabold text-lg sm:text-2xl lg:text-3xl text-[#451A03] leading-snug">${safeTitle}</h3>
        </div>
      </div>
    `;

  const desktopMediaHtml = isFullFrame
    ? `
      <div class="hidden lg:flex lg:col-span-5 min-w-0 bg-gradient-to-br from-[#FFFBEB] via-amber-50/70 to-orange-50/40 p-5 flex-col justify-between gap-4 border-l border-amber-100">
        <div class="flex-1 flex items-center justify-center">
          <img src="${escapeAttr(safeImage)}"${fallbackAttr} alt="${safeTitle}" class="w-full h-auto max-h-[420px] object-contain rounded-2xl shadow-md border border-amber-200/80 bg-white" />
        </div>
        <div class="bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-sm border border-amber-100">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-orange-100 text-[#F97316] flex items-center justify-center shrink-0">
              <i class="fa-solid fa-mobile-screen-button text-lg"></i>
            </div>
            <div>
              <p class="font-bold text-xs text-[#451A03]">Đồng bộ tiến độ trên App ABC Learning Hub</p>
              <p class="text-[11px] text-slate-500">Cập nhật điểm danh, bài viết mẫu &amp; nhận xét của giáo viên sau mỗi tháng</p>
            </div>
          </div>
        </div>
      </div>
    `
    : `
      <div class="hidden lg:block lg:col-span-5 min-w-0 bg-amber-50 relative min-h-[280px]">
        <img src="${escapeAttr(safeImage)}"${fallbackAttr} alt="${safeTitle}" class="w-full h-full object-cover" />
        <div class="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-amber-100">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-orange-100 text-[#F97316] flex items-center justify-center shrink-0">
              <i class="fa-solid fa-mobile-screen-button text-lg"></i>
            </div>
            <div>
              <p class="font-bold text-xs text-[#451A03]">Đồng bộ tiến độ trên App ABC Learning Hub</p>
              <p class="text-[11px] text-slate-500">Cập nhật điểm danh, bài viết mẫu &amp; nhận xét của giáo viên sau mỗi tháng</p>
            </div>
          </div>
        </div>
      </div>
    `;

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12">
      <div class="lg:col-span-7 min-w-0 p-4 sm:p-7 lg:p-9 space-y-4 sm:space-y-5">
        ${subTabsHtml}
        ${mobileMediaHtml}

        <p class="text-slate-700 text-xs sm:text-[15px] leading-relaxed bg-red-50/45 border-l-4 border-[#DC2626] rounded-r-xl px-3.5 py-2 sm:px-4 sm:py-2.5">${escapeHtml(data.description)}</p>

        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-[#43A047]"></span>
              <h4 class="font-display font-extrabold text-xs uppercase tracking-wider text-[#451A03]">Mục tiêu đầu ra cam kết</h4>
            </div>
            <span class="sm:hidden text-[11px] text-slate-400 font-medium">Vuốt ngang <i class="fa-solid fa-arrow-right text-[10px]"></i></span>
          </div>
          ${renderProgramOutcomesHTML(data.outcomes)}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-0.5">
          <div class="bg-[#FFFDF7] p-3 sm:p-4 rounded-2xl border border-[#F3E8D2]">
            <p class="text-[11px] font-bold text-[#78350F] uppercase tracking-wider flex items-center gap-1.5">
              <i class="fa-regular fa-clock text-[#EA580C]"></i>
              <span>Lịch học</span>
            </p>
            ${formatProgramDurationHTML(data.duration)}
          </div>
          <div class="bg-[#FFFDF7] p-3 sm:p-4 rounded-2xl border border-[#F3E8D2] flex flex-col">
            <p class="text-[11px] font-bold text-[#78350F] uppercase tracking-wider flex items-center gap-1.5">
              <i class="fa-solid fa-book text-[#EA580C]"></i>
              <span>Giáo trình &amp; Học liệu</span>
            </p>
            <p class="text-xs sm:text-sm font-medium text-[#475569] mt-1.5 leading-snug">${escapeHtml(data.curriculum)}</p>
          </div>
        </div>

        <div class="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100">
          <div class="min-w-0">
            ${
              data.schedule
                ? `<p class="inline-flex items-start gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-1.5 sm:px-3.5 sm:py-2 leading-snug"><i class="fa-regular fa-calendar-check text-[#F97316] mt-0.5 shrink-0"></i><span>${escapeHtml(data.schedule)}</span></p>`
                : ''
            }
          </div>
          <button type="button" data-consult-program="${escapeAttr(data.chatTag)}" class="shrink-0 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer">
            <i class="fa-solid fa-comments"></i>
            <span>Đăng ký học lộ trình này</span>
          </button>
        </div>
      </div>

      ${desktopMediaHtml}
    </div>
  `;
}

export function switchTalentSubTab(subKey) {
  const parentData = activePrograms['nang-khieu-ic3'];
  const container = document.getElementById('program-content-card');
  if (!parentData?.subPrograms?.[subKey] || !container) return;
  currentTalentSubKey = subKey;

  const subData = {
    ...parentData.subPrograms[subKey],
    badge: parentData.badge,
    badgeClass: parentData.badgeClass
  };

  const subTabsHtml = `
    <div class="pb-3 border-b border-slate-100">
      <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Chọn bộ môn năng khiếu:</p>
      <div class="w-full sm:w-auto flex sm:inline-flex flex-wrap items-center gap-1 p-1.5 sm:p-1 rounded-2xl sm:rounded-full bg-slate-50 border border-slate-200/90 shadow-sm" role="tablist" aria-label="Chọn bộ môn năng khiếu">
        ${Object.entries(parentData.subPrograms)
          .map(
            ([key, item]) => `
            <button
              type="button"
              data-talent-subtab="${escapeAttr(key)}"
              class="whitespace-nowrap px-3 sm:px-4 py-1.5 rounded-xl sm:rounded-full text-xs sm:text-[13px] transition-all cursor-pointer ${
                key === subKey
                  ? 'font-bold bg-white text-[#DC2626] shadow-sm border border-slate-200/80'
                  : 'font-semibold text-slate-500 hover:text-[#451A03] border border-transparent'
              }"
            >
              ${escapeHtml(item.tabLabel)}
            </button>
          `
          )
          .join('')}
      </div>
    </div>
  `;

  container.innerHTML = renderProgramCardHTML(subData, subTabsHtml);
  animateTabSwap(container);
  const activeSubBtn = container.querySelector(`[data-talent-subtab="${subKey}"]`);
  if (activeSubBtn) animateActivePill(activeSubBtn);
}

export function switchProgramTab(tabKey, preferredSubKey = null) {
  const data = activePrograms[tabKey];
  const container = document.getElementById('program-content-card');
  if (!data || !container) return;
  currentProgramKey = tabKey;

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.className = INACTIVE_TAB_CLASS;
    btn.setAttribute('aria-selected', 'false');
  });

  const activeBtn = document.getElementById(`tab-btn-${tabKey}`);
  if (activeBtn) {
    activeBtn.className = ACTIVE_TAB_CLASS;
    activeBtn.setAttribute('aria-selected', 'true');
    animateActivePill(activeBtn);
  }

  if (data.subPrograms) {
    switchTalentSubTab(preferredSubKey || currentTalentSubKey || data.defaultSubKey || 'co-vua');
    return;
  }

  container.innerHTML = renderProgramCardHTML(data);
  animateTabSwap(container);
}

export function initPrograms() {
  switchProgramTab('luyen-chu');

  document.addEventListener('click', (event) => {
    const tabTrigger = event.target.closest('[data-program-tab]');
    if (tabTrigger) {
      switchProgramTab(tabTrigger.dataset.programTab);
      return;
    }

    const subTabTrigger = event.target.closest('[data-talent-subtab]');
    if (subTabTrigger) {
      switchTalentSubTab(subTabTrigger.dataset.talentSubtab);
      return;
    }

    const consultTrigger = event.target.closest('[data-consult-program]');
    if (consultTrigger) {
      openChatForProgram(consultTrigger.dataset.consultProgram);
    }
  });
}
