// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-001
import { APP_LINKS } from '../shared/config/env.js';
import { detectDeviceOS } from '../shared/utils/device.js';
import { closeModal, openModal } from '../shared/utils/dom.js';
import { animateModalOpen } from './animations.js';

let appModalEl = null;
let runtimeAppLinks = { ...APP_LINKS };

export function updateAppLinks({ chPlay, appStore } = {}) {
  if (chPlay) runtimeAppLinks.chPlay = chPlay;
  if (appStore) runtimeAppLinks.appStore = appStore;
  const chPlayLink = document.getElementById('link-chplay-modal');
  const appStoreLink = document.getElementById('link-appstore-modal');
  if (chPlayLink) chPlayLink.href = runtimeAppLinks.chPlay;
  if (appStoreLink) appStoreLink.href = runtimeAppLinks.appStore;
}

function applyDetectedOS() {
  const osInfo = detectDeviceOS();

  const btnIcon = document.getElementById('smart-app-btn-icon');
  const btnText = document.getElementById('smart-app-btn-text');
  if (btnIcon && osInfo.iconClass) {
    btnIcon.className = `${osInfo.iconClass} text-xs text-[#F97316]`;
  }
  if (btnText) {
    if (osInfo.os === 'android') btnText.textContent = 'Tải trên Google Play';
    else if (osInfo.os === 'ios') btnText.textContent = 'Tải trên App Store';
    else btnText.textContent = 'Tải App';
  }

  const modalOsIcon = document.getElementById('modal-os-icon');
  const modalDetectedOs = document.getElementById('modal-detected-os');
  if (modalOsIcon && osInfo.iconClass) {
    modalOsIcon.className = osInfo.iconClass;
  }
  if (modalDetectedOs) {
    modalDetectedOs.textContent = osInfo.badgeText;
  }

  const chPlayLink = document.getElementById('link-chplay-modal');
  const appStoreLink = document.getElementById('link-appstore-modal');
  if (chPlayLink) chPlayLink.href = runtimeAppLinks.chPlay;
  if (appStoreLink) appStoreLink.href = runtimeAppLinks.appStore;

  const storeButtons = document.querySelectorAll('[data-store-btn]');
  storeButtons.forEach((btn) => {
    const isMatch = btn.dataset.storeBtn === osInfo.os;
    btn.classList.toggle('ring-4', isMatch);
    btn.classList.toggle('ring-[#F97316]/35', isMatch);
    btn.classList.toggle('scale-[1.02]', isMatch);
  });

  return osInfo;
}

export function openSmartAppStore(event) {
  if (event) event.preventDefault();
  const osInfo = applyDetectedOS();

  if (osInfo.os === 'android') {
    window.open(runtimeAppLinks.chPlay, '_blank', 'noopener,noreferrer');
    return;
  }

  if (osInfo.os === 'ios') {
    window.open(runtimeAppLinks.appStore, '_blank', 'noopener,noreferrer');
    return;
  }

  if (appModalEl) {
    openModal(appModalEl);
    animateModalOpen(appModalEl);
  }
}

export function closeAppModal() {
  if (!appModalEl || appModalEl.classList.contains('hidden')) return;
  closeModal(appModalEl);
}

export function initNavbar() {
  appModalEl = document.getElementById('app-choice-modal');

  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
  }

  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      if (mobileMenu) mobileMenu.classList.add('hidden');
    });
  });

  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  applyDetectedOS();

  document.addEventListener('click', (event) => {
    const openBtn = event.target.closest('[data-action="open-app-store"]');
    if (openBtn) {
      openSmartAppStore(event);
      return;
    }

    const closeBtn = event.target.closest('[data-action="close-app-modal"]');
    if (closeBtn) {
      closeAppModal();
      return;
    }

    if (appModalEl && event.target === appModalEl) {
      closeAppModal();
    }
  });
}
