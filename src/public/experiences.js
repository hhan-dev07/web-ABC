// Sources: backend/schema.sql (public.experiences); src/shared/api/experiences.api.js
import { ExperiencesAPI } from '../shared/api/experiences.api.js';
import { closeModal, escapeAttr, escapeHtml, openModal } from '../shared/utils/dom.js';
import {
  buildNewsMediaHTML,
  isSafeUrl,
  isVideoUrl,
  parseDriveFileId,
  parseYouTubeId
} from '../shared/utils/media-url.js';
import { animateModalOpen } from './animations.js';

const DEFAULT_EXPERIENCES = [
  {
    id: 'exp-default-1',
    title: 'Hội chợ Tài chính – Kỹ năng sống ABC',
    subtitle: 'Học sinh thực hành giao tiếp, tính toán & quản lý chi tiêu thực tế',
    media_url: 'images/hoi-cho.jpg',
    external_link: ''
  },
  {
    id: 'exp-default-2',
    title: 'Lễ hội & Hoạt động ngoại khóa',
    subtitle: 'Sân chơi kết nối, rèn sự tự tin trước đám đông cho các bé',
    media_url: 'images/lehoi.jpg',
    external_link: ''
  },
  {
    id: 'exp-default-3',
    title: 'Lớp Cờ vua – Phát triển tư duy chiến lược',
    subtitle: 'Rèn khả năng tập trung sâu, kiên nhẫn và tư duy logic',
    media_url: 'images/covua.jpg',
    external_link: ''
  },
  {
    id: 'exp-default-4',
    title: 'Võ thuật & Rèn luyện thể chất',
    subtitle: 'Xây dựng thể lực khỏe mạnh, kỷ luật và tinh thần tự vệ',
    media_url: 'images/vo-thuat.jpg',
    external_link: ''
  },
  {
    id: 'exp-default-5',
    title: 'Hội họa sáng tạo & Thẩm mỹ',
    subtitle: 'Khơi gợi trí tưởng tượng và cảm thụ nghệ thuật cho học viên nhí',
    media_url: 'images/mithuat.jpg',
    external_link: ''
  },
  {
    id: 'exp-default-6',
    title: 'Thực hành Tin học Quốc tế IC3',
    subtitle: 'Phòng máy tính hiện đại giúp học sinh làm chủ công nghệ số an toàn',
    media_url: 'images/thuc-hanh-ic3.jpg',
    external_link: ''
  }
];

let experiencesList = [...DEFAULT_EXPERIENCES];
let experienceModalEl = null;

function buildExperienceCardMedia(item) {
  const url = String(item.media_url || '').trim();
  const safeTitle = escapeAttr(item.title || 'Trải nghiệm thực tế Trung Tâm ABC');
  const ytId = parseYouTubeId(url);
  if (ytId) {
    return `
      <img src="https://img.youtube.com/vi/${escapeAttr(ytId)}/hqdefault.jpg"
        alt="${safeTitle}" draggable="false"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none" />
      <span class="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span class="w-11 h-11 rounded-full bg-black/60 backdrop-blur-sm text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform border border-white/30">
          <i class="fa-solid fa-play text-sm ml-0.5"></i>
        </span>
      </span>
    `;
  }

  const driveId = parseDriveFileId(url);
  if (driveId) {
    return `
      <div class="w-full h-full bg-gradient-to-br from-[#78350F] via-[#92400E] to-[#451A03] flex flex-col items-center justify-center text-white gap-2 pointer-events-none">
        <span class="w-11 h-11 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
          <i class="fa-solid fa-play text-sm ml-0.5"></i>
        </span>
        <span class="text-[11px] font-semibold text-amber-100">Video trải nghiệm</span>
      </div>
    `;
  }

  if (isVideoUrl(url)) {
    return `
      <video src="${escapeAttr(url)}" muted playsinline preload="metadata"
        class="w-full h-full object-cover bg-slate-900 pointer-events-none"></video>
      <span class="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span class="w-11 h-11 rounded-full bg-black/60 backdrop-blur-sm text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform border border-white/30">
          <i class="fa-solid fa-play text-sm ml-0.5"></i>
        </span>
      </span>
    `;
  }

  return `
    <img src="${escapeAttr(url)}" alt="${safeTitle}" draggable="false" loading="lazy"
      data-fallback-src="https://placehold.co/640x400/78350F/FFFFFF?text=Trung+Tam+ABC"
      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none" />
  `;
}

function buildExperienceCardHTML(item) {
  const safeId = escapeAttr(item.id);
  const title = escapeHtml(item.title || 'Trải nghiệm thực tế ABC');
  const isVid = isVideoUrl(item.media_url);

  return `
    <button type="button" data-experience-id="${safeId}"
      class="group relative shrink-0 w-[250px] sm:w-[290px] lg:w-[310px] aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-sm hover:shadow-soft text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#DC2626] select-none">
      ${buildExperienceCardMedia(item)}
      <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none"></div>
      ${
        isVid
          ? `<span class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-[10px] font-bold text-white uppercase tracking-wider pointer-events-none">
               <i class="fa-solid fa-video mr-1 text-[#FBBF24]"></i>Video
             </span>`
          : ''
      }
      <div class="absolute bottom-3 left-3.5 right-3.5 pointer-events-none">
        <p class="font-display font-bold text-xs sm:text-sm text-white leading-snug line-clamp-2 drop-shadow-xs">
          ${title}
        </p>
      </div>
    </button>
  `;
}

function renderExperiencesGallery() {
  const track = document.getElementById('experiences-track');
  if (!track) return;

  const validItems = experiencesList.filter((item) => item && item.media_url && isSafeUrl(item.media_url));
  if (validItems.length === 0) {
    track.innerHTML = `
      <div class="w-full py-10 px-6 text-center text-sm text-slate-500 bg-[#FFFDF7] rounded-3xl border border-[#F3E8D2]">
        Chưa có ảnh hoặc video trải nghiệm nào.
      </div>
    `;
    return;
  }

  // Chỉ chia 2 hàng xen kẽ khi hàng trên có đủ 4 mục (tức tổng > 4 mục)
  if (validItems.length <= 4) {
    track.innerHTML = `
      <div class="experience-row-scroller w-full overflow-x-auto scroll-smooth no-scrollbar cursor-grab active:cursor-grabbing">
        <div class="w-max flex items-stretch gap-4 sm:gap-5 px-6 sm:px-14 lg:px-20">
          ${validItems.map(buildExperienceCardHTML).join('')}
        </div>
      </div>
    `;
    bindExperienceRowDragScroll(track);
    return;
  }

  const topCount = Math.max(4, Math.ceil(validItems.length / 2));
  const topRow = validItems.slice(0, topCount);
  const bottomRow = validItems.slice(topCount);

  track.innerHTML = `
    <div class="experience-row-scroller w-full overflow-x-auto scroll-smooth no-scrollbar cursor-grab active:cursor-grabbing">
      <div class="w-max flex items-stretch gap-4 sm:gap-5 px-6 sm:px-14 lg:px-20">
        ${topRow.map(buildExperienceCardHTML).join('')}
      </div>
    </div>
    <div class="experience-row-scroller w-full overflow-x-auto scroll-smooth no-scrollbar cursor-grab active:cursor-grabbing">
      <div class="w-max flex items-stretch gap-4 sm:gap-5 pl-20 sm:pl-36 lg:pl-44 pr-6 sm:pr-14 lg:pr-20">
        ${bottomRow.map(buildExperienceCardHTML).join('')}
      </div>
    </div>
  `;
  bindExperienceRowDragScroll(track);
}

export function openExperienceModal(expId) {
  const item = experiencesList.find((e) => String(e.id) === String(expId));
  if (!item || !experienceModalEl) return;

  const body = document.getElementById('experience-modal-body');
  if (!body) return;

  const mediaHtml = buildNewsMediaHTML(
    item.media_url,
    'https://placehold.co/800x500/78350F/FFFFFF?text=Trung+Tam+ABC',
    item.title,
    true
  );
  const hasLink = Boolean(item.external_link && isSafeUrl(item.external_link));

  body.innerHTML = `
    <div class="w-full aspect-video bg-slate-950 flex items-center justify-center overflow-hidden rounded-t-3xl">
      ${mediaHtml}
    </div>
    <div class="p-5 sm:p-7 space-y-3">
      <h3 class="font-display font-extrabold text-lg sm:text-xl text-[#451A03] leading-snug">
        ${escapeHtml(item.title || 'Trải nghiệm thực tế Trung Tâm ABC')}
      </h3>
      ${
        item.subtitle
          ? `<p class="text-sm text-[#57534E] leading-relaxed whitespace-pre-line">${escapeHtml(item.subtitle)}</p>`
          : ''
      }
      ${
        hasLink
          ? `<div class="pt-2">
               <a href="${escapeAttr(item.external_link)}" target="_blank" rel="noopener noreferrer"
                 class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFF7ED] hover:bg-[#FED7AA]/60 border border-[#FED7AA] text-[#DC2626] font-bold text-xs sm:text-sm transition-colors">
                 <span>Xem bài viết / video gốc</span>
                 <i class="fa-solid fa-arrow-up-right-from-square text-[11px]"></i>
               </a>
             </div>`
          : ''
      }
    </div>
  `;

  openModal(experienceModalEl, { lockScroll: true });
  animateModalOpen(experienceModalEl);
}

export function closeExperienceModal() {
  if (!experienceModalEl || experienceModalEl.classList.contains('hidden')) return;
  const body = document.getElementById('experience-modal-body');
  if (body) body.innerHTML = '';
  closeModal(experienceModalEl, { unlockScroll: true });
}

function bindExperienceRowDragScroll(container) {
  if (!container) return;
  container.querySelectorAll('.experience-row-scroller').forEach((scroller) => {
    if (scroller.dataset.dragBound === '1') return;
    scroller.dataset.dragBound = '1';

    let isDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let didDrag = false;

    scroller.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      isDown = true;
      didDrag = false;
      startX = e.pageX - scroller.offsetLeft;
      startScrollLeft = scroller.scrollLeft;
      scroller.classList.remove('scroll-smooth');
    });

    const stopDragging = () => {
      if (!isDown) return;
      isDown = false;
      scroller.classList.add('scroll-smooth');
    };

    window.addEventListener('mouseup', stopDragging);
    scroller.addEventListener('mouseleave', stopDragging);

    scroller.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const x = e.pageX - scroller.offsetLeft;
      const walk = x - startX;
      if (Math.abs(walk) > 6) {
        didDrag = true;
        e.preventDefault();
        scroller.scrollLeft = startScrollLeft - walk * 1.25;
      }
    });

    scroller.addEventListener(
      'click',
      (e) => {
        if (didDrag) {
          e.stopPropagation();
          e.preventDefault();
          didDrag = false;
        }
      },
      true
    );
  });
}

async function fetchExperiences() {
  try {
    const { data, error } = await ExperiencesAPI.getAll(true);
    if (!error && Array.isArray(data) && data.length > 0) {
      experiencesList = data;
    } else {
      experiencesList = [...DEFAULT_EXPERIENCES];
    }
  } catch (err) {
    console.warn('[experiences] Falling back to default gallery:', err);
    experiencesList = [...DEFAULT_EXPERIENCES];
  }
  renderExperiencesGallery();
}

export function initExperiences() {
  experienceModalEl = document.getElementById('experience-media-modal');

  renderExperiencesGallery();

  document.addEventListener('click', (event) => {
    const cardBtn = event.target.closest('[data-experience-id]');
    if (cardBtn) {
      openExperienceModal(cardBtn.dataset.experienceId);
      return;
    }

    const closeBtn = event.target.closest('[data-action="close-experience-modal"]');
    if (closeBtn) {
      closeExperienceModal();
      return;
    }

    if (experienceModalEl && event.target === experienceModalEl) {
      closeExperienceModal();
    }
  });

  fetchExperiences();
}
