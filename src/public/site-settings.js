// Sources: docs/architecture/home-modules.md#1-danh-sách-module-srcpublic; docs/02_REQUIREMENTS.md#FR-016
import { SiteSettingsAPI } from '../shared/api/site-settings.api.js';
import { programData } from '../shared/data/programs.data.js';
import {
  SITE_SETTING_KEYS,
  mergePageInfo,
  mergeProgramsData,
  mergeSocialProof,
  normalizeFaqList,
  rowsToSettingsMap
} from '../shared/data/site-settings.data.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { applyChatboxSettings } from './chatbox.js';
import { updateAppLinks } from './navbar.js';
import { applyProgramsData } from './programs.js';

function renderHeroHeadline(el, headline, highlight) {
  const safeHeadline = String(headline || '').trim();
  const safeHighlight = String(highlight || '').trim();
  if (!safeHighlight) {
    el.textContent = safeHeadline;
    return;
  }
  const idx = safeHeadline.toLowerCase().indexOf(safeHighlight.toLowerCase());
  if (idx === -1) {
    el.textContent = safeHeadline;
    return;
  }
  const before = escapeHtml(safeHeadline.slice(0, idx));
  const match = escapeHtml(safeHeadline.slice(idx, idx + safeHighlight.length));
  const after = escapeHtml(safeHeadline.slice(idx + safeHighlight.length));
  el.innerHTML = `${before}<em class="italic font-medium text-[#C2410C]">${match}</em>${after}`;
}

function applyPageInfo(info) {
  document.querySelectorAll('[data-site-field]').forEach((el) => {
    const field = el.dataset.siteField;
    if (field === 'heroHeadline') {
      renderHeroHeadline(el, info.heroHeadline, info.heroHighlight);
    } else if (field && typeof info[field] === 'string') {
      el.textContent = info[field];
    }
  });

  document.querySelectorAll('[data-site-img]').forEach((img) => {
    const field = img.dataset.siteImg;
    if (field && info[field]) {
      img.src = info[field];
    }
  });

  const hrefMap = {
    zalo: info.zaloUrl,
    tel: `tel:${info.hotlineTel}`,
    facebook: info.facebookUrl,
    tiktok: info.tiktokUrl,
    map: info.mapUrl
  };
  document.querySelectorAll('[data-site-href]').forEach((link) => {
    const key = link.dataset.siteHref;
    if (key && hrefMap[key]) {
      link.href = hrefMap[key];
    }
  });

  const heroStatsEl = document.getElementById('hero-stats-grid');
  if (heroStatsEl && Array.isArray(info.heroStats)) {
    heroStatsEl.innerHTML = info.heroStats
      .map((stat, idx) => `
        <div class="text-center lg:text-left${idx > 0 ? ' border-l border-[#E7DFD3] pl-4' : ''}">
          <p class="font-serif font-semibold text-2xl sm:text-[28px] text-[#1F1610] leading-none tabular-nums">${escapeHtml(stat.value)}</p>
          <p class="text-[11px] sm:text-xs text-[#8C7F72] mt-1.5">${escapeHtml(stat.label)}</p>
        </div>
      `)
      .join('');
  }

  const achStatsEl = document.getElementById('achievement-stats-grid');
  if (achStatsEl && Array.isArray(info.achievementStats)) {
    achStatsEl.innerHTML = info.achievementStats
      .map((stat, idx) => `
        <div class="text-center lg:px-6">
          <p class="font-serif font-semibold text-4xl sm:text-5xl ${idx % 2 === 1 ? 'text-[#C2410C]' : 'text-[#1F1610]'} leading-none tabular-nums">${escapeHtml(stat.value)}</p>
          <p class="text-xs sm:text-sm text-[#5C5147] mt-3 leading-snug">${escapeHtml(stat.label)}</p>
        </div>
      `)
      .join('');
  }

  updateAppLinks({ chPlay: info.chPlayUrl, appStore: info.appStoreUrl });
  applyChatboxSettings({ zaloUrl: info.zaloUrl });
}

function applySocialProof(socialProof) {
  const facilityEl = document.getElementById('facility-carousel');
  if (facilityEl && facilityEl.dataset.managedBy !== 'facilities' && Array.isArray(socialProof.facilities)) {
    facilityEl.innerHTML = socialProof.facilities
      .map((item) => `
        <button type="button"
          data-lightbox-src="${escapeAttr(item.image)}"
          data-lightbox-title="${escapeAttr(item.title)}"
          data-lightbox-desc="${escapeAttr(item.desc)}"
          class="shrink-0 snap-start w-[85%] sm:w-[48%] lg:w-auto min-w-[260px] group relative rounded-3xl overflow-hidden aspect-[4/3] text-left cursor-pointer border-2 border-white/15 hover:border-[#FBBF24] transition-all shadow-lg focus:outline-none focus:ring-2 focus:ring-[#FBBF24]">
          <img
            src="${escapeAttr(item.image)}"
            data-fallback-src="https://placehold.co/600x400/92400E/FFFFFF?text=Co+So+ABC"
            alt="${escapeAttr(item.title)}"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-[#451A03]/90 via-[#451A03]/20 to-transparent"></div>
          <span class="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/45 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <i class="fa-solid fa-expand text-xs"></i>
          </span>
          <p class="absolute bottom-4 left-4 right-4 font-display font-bold text-sm sm:text-[15px] text-white leading-snug">
            ${escapeHtml(item.title)}
          </p>
        </button>
      `)
      .join('');
  }

  const testimonialsEl = document.getElementById('testimonials-grid');
  if (testimonialsEl && Array.isArray(socialProof.testimonials)) {
    testimonialsEl.innerHTML = socialProof.testimonials
      .map((item, idx) => `
        <article class="shrink-0 snap-start w-[86%] sm:w-[70%] md:w-auto bg-white p-7 sm:p-8 rounded-3xl border border-amber-200/80 shadow-card flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-5">
              <span class="font-display text-4xl leading-none text-[#F97316]/45" aria-hidden="true">&ldquo;</span>
              <span class="text-[10.5px] font-bold uppercase tracking-wider text-[#92400E] bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200/70">${escapeHtml(item.tag)}</span>
            </div>
            <p class="text-[15px] text-slate-700 leading-relaxed italic">
              ${escapeHtml(item.quote)}
            </p>
          </div>
          <div class="flex items-center gap-3.5 mt-7 pt-5 border-t border-amber-100">
            <div class="w-10 h-10 rounded-full ${idx % 2 === 1 ? 'bg-[#EA580C] text-white' : 'bg-[#78350F] text-white'} font-display font-bold flex items-center justify-center text-sm shrink-0">${escapeHtml(item.initials)}</div>
            <div>
              <p class="font-display font-bold text-sm text-[#451A03]">${escapeHtml(item.parentName)}</p>
              <p class="text-xs text-slate-500">${escapeHtml(item.parentMeta)}</p>
            </div>
          </div>
        </article>
      `)
      .join('');
  }
}

export async function initSiteSettings() {
  try {
    const { data, error } = await SiteSettingsAPI.getAll();
    if (error || !Array.isArray(data) || data.length === 0) return;

    const settings = rowsToSettingsMap(data);

    if (settings[SITE_SETTING_KEYS.PAGE_INFO]) {
      applyPageInfo(mergePageInfo(settings[SITE_SETTING_KEYS.PAGE_INFO]));
    }

    if (settings[SITE_SETTING_KEYS.SOCIAL_PROOF]) {
      applySocialProof(mergeSocialProof(settings[SITE_SETTING_KEYS.SOCIAL_PROOF]));
    }

    if (settings[SITE_SETTING_KEYS.PROGRAMS]) {
      applyProgramsData(mergeProgramsData(programData, settings[SITE_SETTING_KEYS.PROGRAMS]));
    }

    if (settings[SITE_SETTING_KEYS.FAQ]) {
      applyChatboxSettings({ faqList: normalizeFaqList(settings[SITE_SETTING_KEYS.FAQ]) });
    }
  } catch (err) {
    console.warn('[site-settings] Using default static content:', err);
  }
}
