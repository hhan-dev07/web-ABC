// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-003
import { closeModal, openModal } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';
import { animateModalOpen } from './animations.js';

let lightboxEl = null;
let imgEl = null;
let titleEl = null;
let descEl = null;

export function openFacilityLightbox(src, title, desc) {
  if (!lightboxEl || !imgEl) return;
  if (!isSafeUrl(src)) return;

  imgEl.src = src;
  imgEl.alt = title || 'Ảnh cơ sở vật chất';
  if (titleEl) titleEl.textContent = title || '';
  if (descEl) descEl.textContent = desc || '';

  openModal(lightboxEl);
  document.body.classList.add('overflow-hidden');
  animateModalOpen(lightboxEl);
}

export function closeFacilityLightbox() {
  if (!lightboxEl || lightboxEl.classList.contains('hidden')) return;
  closeModal(lightboxEl);
  document.body.classList.remove('overflow-hidden');
}

export function scrollSolutionsCarousel(direction) {
  const el = document.getElementById('solutions-carousel');
  if (!el) return;
  const dir = Number(direction) < 0 ? -1 : 1;
  el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
}

export function initLightbox() {
  lightboxEl = document.getElementById('facility-lightbox');
  imgEl = document.getElementById('facility-lightbox-img');
  titleEl = document.getElementById('facility-lightbox-title');
  descEl = document.getElementById('facility-lightbox-desc');

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-lightbox-src]');
    if (trigger) {
      openFacilityLightbox(
        trigger.dataset.lightboxSrc,
        trigger.dataset.lightboxTitle,
        trigger.dataset.lightboxDesc
      );
      return;
    }

    const closeBtn = event.target.closest('[data-action="close-lightbox"]');
    if (closeBtn) {
      closeFacilityLightbox();
      return;
    }

    const scrollBtn = event.target.closest('[data-solutions-scroll]');
    if (scrollBtn) {
      scrollSolutionsCarousel(scrollBtn.dataset.solutionsScroll);
      return;
    }

    if (lightboxEl && event.target === lightboxEl) {
      closeFacilityLightbox();
    }
  });
}
