// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-013
import { animate, hover, inView, press, scroll, stagger } from 'motion';

export const MOTION_PRESETS = {
  snap: { type: 'spring', bounce: 0.16, visualDuration: 0.22 },
  ui: { type: 'spring', bounce: 0.18, visualDuration: 0.34 },
  gentle: { type: 'spring', bounce: 0.12, visualDuration: 0.5 },
  counter: { duration: 1.35, ease: [0.16, 1, 0.3, 1] }
};

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function formatVietnameseNumber(value) {
  return Number(value).toLocaleString('vi-VN');
}

function initScrollProgressBar() {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar) return;
  scroll(animate(bar, { scaleX: [0, 1] }, { ease: 'linear' }));
}

function initHeroEntrance() {
  const heroItems = document.querySelectorAll('[data-hero-animate]');
  if (heroItems.length === 0) return;

  animate(
    heroItems,
    { opacity: [0.01, 1], y: [20, 0] },
    {
      ...MOTION_PRESETS.gentle,
      delay: stagger(0.075)
    }
  );
}

function initHeroParallax() {
  const parallaxItems = document.querySelectorAll('[data-hero-parallax]');
  for (let i = 0; i < parallaxItems.length; i += 1) {
    const el = parallaxItems[i];
    const heroSection = el.closest('section');
    if (!heroSection) continue;

    scroll(
      animate(el, { y: [0, -16] }, { ease: 'linear' }),
      {
        target: heroSection,
        offset: ['start start', 'end start']
      }
    );
  }
}

function initCounters() {
  const counters = document.querySelectorAll('[data-count-to]');
  for (let i = 0; i < counters.length; i += 1) {
    const el = counters[i];
    const targetNum = Number(el.dataset.countTo);
    const suffix = el.dataset.countSuffix || '';
    if (!Number.isFinite(targetNum) || targetNum <= 0) continue;

    inView(
      el,
      () => {
        const duration = targetNum >= 1000 ? 1.35 : 0.95;
        animate(0, targetNum, {
          duration,
          ease: MOTION_PRESETS.counter.ease,
          onUpdate(latest) {
            el.textContent = `${formatVietnameseNumber(Math.round(latest))}${suffix}`;
          }
        });
      },
      { amount: 0.4 }
    );
  }
}

function initScrollReveals() {
  const revealItems = document.querySelectorAll('[data-reveal]');
  for (let i = 0; i < revealItems.length; i += 1) {
    const el = revealItems[i];
    inView(
      el,
      (target) => {
        animate(target, { y: [20, 0] }, MOTION_PRESETS.gentle);
      },
      { amount: 0.12 }
    );
  }

  const revealGroups = document.querySelectorAll('[data-reveal-group]');
  for (let i = 0; i < revealGroups.length; i += 1) {
    const group = revealGroups[i];
    inView(
      group,
      () => {
        const children = group.querySelectorAll(':scope > [data-reveal-item]');
        if (children.length === 0) return;
        animate(
          children,
          { y: [22, 0], scale: [0.985, 1] },
          {
            ...MOTION_PRESETS.gentle,
            delay: stagger(0.07)
          }
        );
      },
      { amount: 0.12 }
    );
  }
}

function initGestures() {
  press('[data-motion-press]', (el) => {
    animate(el, { scale: 0.96 }, MOTION_PRESETS.snap);
    return () => {
      animate(el, { scale: 1 }, MOTION_PRESETS.snap);
    };
  });

  hover('[data-motion-hover]', (el) => {
    animate(el, { y: -4, scale: 1.01 }, MOTION_PRESETS.snap);
    return () => {
      animate(el, { y: 0, scale: 1 }, MOTION_PRESETS.snap);
    };
  });
}

export function initAnimations() {
  if (prefersReducedMotion()) return;

  try {
    initScrollProgressBar();
    initHeroEntrance();
    initHeroParallax();
    initCounters();
    initScrollReveals();
    initGestures();
  } catch (err) {
    console.warn('[animations] Graceful fallback without motion:', err);
  }
}

export function animateTabSwap(container) {
  if (!container || prefersReducedMotion()) return;
  try {
    animate(
      container,
      { opacity: [0.25, 1], y: [12, 0] },
      MOTION_PRESETS.ui
    );
  } catch {
    container.classList.remove('animate-fade-up');
    void container.offsetWidth;
    container.classList.add('animate-fade-up');
  }
}

export function animateActivePill(btn) {
  if (!btn || prefersReducedMotion()) return;
  try {
    animate(btn, { scale: [0.95, 1] }, MOTION_PRESETS.snap);
  } catch {
    // No-op: active style is already toggled
  }
}

export function animateCardsEntrance(container, itemSelector = ':scope > *') {
  if (!container || prefersReducedMotion()) return;
  try {
    const items = Array.from(container.querySelectorAll(itemSelector)).slice(0, 8);
    if (items.length === 0) return;
    animate(
      items,
      { opacity: [0.35, 1], y: [14, 0] },
      {
        ...MOTION_PRESETS.ui,
        delay: stagger(0.045)
      }
    );
  } catch {
    // No-op: cards are already rendered
  }
}

export function animateModalOpen(modalEl) {
  if (!modalEl || prefersReducedMotion()) return;
  const dialog = modalEl.firstElementChild || modalEl;
  try {
    animate(
      dialog,
      { opacity: [0, 1], scale: [0.94, 1], y: [16, 0] },
      MOTION_PRESETS.ui
    );
  } catch {
    // No-op: modal visibility is already toggled
  }
}

export function animateChatOpen(chatWindowEl) {
  if (!chatWindowEl || prefersReducedMotion()) return;
  try {
    chatWindowEl.style.transformOrigin = 'bottom right';
    animate(
      chatWindowEl,
      { opacity: [0, 1], scale: [0.92, 1], y: [16, 0] },
      MOTION_PRESETS.ui
    );
  } catch {
    // No-op: chat window visibility is already toggled
  }
}

export function animateChatMessage(msgEl) {
  if (!msgEl || prefersReducedMotion()) return;
  try {
    animate(
      msgEl,
      { opacity: [0, 1], y: [10, 0] },
      MOTION_PRESETS.snap
    );
  } catch {
    // No-op: message is already appended
  }
}
