// Sources: docs/02_REQUIREMENTS.md#FR-016; docs/architecture/admin-modules.md#1-danh-sách-module-dự-kiến-srcadmin; docs/database/schema.md#9-bảng-site_settings
import { MediaAPI } from '../shared/api/media.api.js';
import { SiteSettingsAPI } from '../shared/api/site-settings.api.js';
import { isMissingTableError } from '../shared/api/supabase.client.js';
import { faqKnowledgeBase } from '../shared/data/faq.data.js';
import { programData } from '../shared/data/programs.data.js';
import {
  PROGRAM_EDITOR_OPTIONS,
  SITE_SETTING_KEYS,
  mergePageInfo,
  mergeProgramsData,
  mergeSocialProof,
  rowsToSettingsMap,
  stripHtmlForEditor
} from '../shared/data/site-settings.data.js';
import { escapeAttr, escapeHtml, getTrimmedValue, setInputValue } from '../shared/utils/dom.js';

const SUBTAB_ACTIVE =
  'settings-subtab-btn px-4 py-2.5 rounded-xl text-sm font-bold bg-slate-900 text-white transition cursor-pointer';
const SUBTAB_INACTIVE =
  'settings-subtab-btn px-4 py-2.5 rounded-xl text-sm font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer';

let settingsMap = {};
let workingFacilities = [];
let workingTestimonials = [];
let workingFaqs = [];
let listenersBound = false;

function toggleSchemaBanner(show, message = '') {
  const banner = document.getElementById('settings-schema-banner');
  if (!banner) return;
  if (show) {
    banner.textContent = message || 'Cơ sở dữ liệu chưa có bảng site_settings. Hãy chạy migration trong backend/schema.sql để lưu thay đổi Cài đặt Trang.';
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

function switchSettingsSubtab(subtabName) {
  const keys = ['page-info', 'programs', 'social-proof', 'faq'];
  const activeKey = keys.includes(subtabName) ? subtabName : 'page-info';

  document.querySelectorAll('[data-settings-subtab]').forEach((btn) => {
    btn.className = btn.dataset.settingsSubtab === activeKey ? SUBTAB_ACTIVE : SUBTAB_INACTIVE;
  });
  for (const key of keys) {
    document.getElementById(`settings-panel-${key}`)?.classList.toggle('hidden', key !== activeKey);
  }
}

function renderStatInputs(containerId, items, prefix) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = items
    .map((item, idx) => `
      <div class="grid grid-cols-12 gap-2">
        <input type="text" data-stat-value="${prefix}-${idx}" value="${escapeAttr(item.value)}" placeholder="Số"
          class="col-span-4 px-2.5 py-2 rounded-lg border border-slate-300 text-sm font-semibold" />
        <input type="text" data-stat-label="${prefix}-${idx}" value="${escapeAttr(item.label)}" placeholder="Nhãn mô tả"
          class="col-span-8 px-2.5 py-2 rounded-lg border border-slate-300 text-xs" />
      </div>
    `)
    .join('');
}

function collectStatInputs(prefix, count) {
  const list = [];
  for (let i = 0; i < count; i += 1) {
    const value = (document.querySelector(`[data-stat-value="${prefix}-${i}"]`)?.value || '').trim();
    const label = (document.querySelector(`[data-stat-label="${prefix}-${i}"]`)?.value || '').trim();
    list.push({ value, label });
  }
  return list;
}

function populatePageInfoForm() {
  const info = mergePageInfo(settingsMap[SITE_SETTING_KEYS.PAGE_INFO]);
  setInputValue('cfg-brand-name', info.brandName);
  setInputValue('cfg-slogan', info.slogan);
  setInputValue('cfg-hero-eyebrow', info.heroEyebrow);
  setInputValue('cfg-hero-highlight', info.heroHighlight);
  setInputValue('cfg-hero-headline', info.heroHeadline);
  setInputValue('cfg-hero-subtitle', info.heroSubtitle);
  setInputValue('cfg-hero-main-url', info.heroMainImage);
  setInputValue('cfg-hero-main-caption', info.heroMainCaption);
  setInputValue('cfg-hero-sub-url', info.heroSubImage);
  setInputValue('cfg-hero-sub-eyebrow', info.heroSubEyebrow);
  setInputValue('cfg-hero-sub-title', info.heroSubTitle);
  setInputValue('cfg-hotline-display', info.hotlineDisplay);
  setInputValue('cfg-hotline-tel', info.hotlineTel);
  setInputValue('cfg-email', info.email);
  setInputValue('cfg-address', info.address);
  setInputValue('cfg-working-hours', info.workingHours);
  setInputValue('cfg-zalo-url', info.zaloUrl);
  setInputValue('cfg-facebook-url', info.facebookUrl);
  setInputValue('cfg-tiktok-url', info.tiktokUrl);
  setInputValue('cfg-map-url', info.mapUrl);
  setInputValue('cfg-chplay-url', info.chPlayUrl);
  setInputValue('cfg-appstore-url', info.appStoreUrl);
  renderStatInputs('cfg-hero-stats-inputs', info.heroStats, 'hero');
  renderStatInputs('cfg-ach-stats-inputs', info.achievementStats, 'ach');
}

async function uploadImageIfSelected(fileInputId) {
  const file = document.getElementById(fileInputId)?.files?.[0] || null;
  if (!file) return null;
  return await MediaAPI.uploadImageToSupabase(file, 'settings', 1200, 0.84);
}

async function savePageInfo(event) {
  event.preventDefault();
  const btn = document.getElementById('btn-save-page-info');
  if (btn) btn.disabled = true;
  const uploadedPaths = [];

  try {
    const mainUpload = await uploadImageIfSelected('cfg-hero-main-file');
    if (mainUpload) uploadedPaths.push(mainUpload.filePath);

    const subUpload = await uploadImageIfSelected('cfg-hero-sub-file');
    if (subUpload) uploadedPaths.push(subUpload.filePath);

    const payload = {
      brandName: getTrimmedValue('cfg-brand-name'),
      slogan: getTrimmedValue('cfg-slogan'),
      heroEyebrow: getTrimmedValue('cfg-hero-eyebrow'),
      heroHighlight: getTrimmedValue('cfg-hero-highlight'),
      heroHeadline: getTrimmedValue('cfg-hero-headline'),
      heroSubtitle: getTrimmedValue('cfg-hero-subtitle'),
      heroMainImage: mainUpload ? mainUpload.publicUrl : getTrimmedValue('cfg-hero-main-url'),
      heroMainCaption: getTrimmedValue('cfg-hero-main-caption'),
      heroSubImage: subUpload ? subUpload.publicUrl : getTrimmedValue('cfg-hero-sub-url'),
      heroSubEyebrow: getTrimmedValue('cfg-hero-sub-eyebrow'),
      heroSubTitle: getTrimmedValue('cfg-hero-sub-title'),
      heroStats: collectStatInputs('hero', 3),
      achievementStats: collectStatInputs('ach', 4),
      hotlineDisplay: getTrimmedValue('cfg-hotline-display'),
      hotlineTel: getTrimmedValue('cfg-hotline-tel'),
      email: getTrimmedValue('cfg-email'),
      address: getTrimmedValue('cfg-address'),
      workingHours: getTrimmedValue('cfg-working-hours'),
      zaloUrl: getTrimmedValue('cfg-zalo-url'),
      facebookUrl: getTrimmedValue('cfg-facebook-url'),
      tiktokUrl: getTrimmedValue('cfg-tiktok-url'),
      mapUrl: getTrimmedValue('cfg-map-url'),
      chPlayUrl: getTrimmedValue('cfg-chplay-url'),
      appStoreUrl: getTrimmedValue('cfg-appstore-url')
    };

    const { error } = await SiteSettingsAPI.upsert(SITE_SETTING_KEYS.PAGE_INFO, payload);
    if (error) {
      for (const path of uploadedPaths) {
        await MediaAPI.safeRemoveFromSupabase(path, 'dọn ảnh cài đặt mồ côi');
      }
      throw error;
    }

    settingsMap[SITE_SETTING_KEYS.PAGE_INFO] = payload;
    setInputValue('cfg-hero-main-file', '');
    setInputValue('cfg-hero-sub-file', '');
    populatePageInfoForm();
    alert('Đã lưu Thông tin Trang & Hero thành công!');
  } catch (err) {
    alert('Không thể lưu Thông tin Trang: ' + (err?.message || err));
  } finally {
    if (btn) btn.disabled = false;
  }
}

function initProgramSelector() {
  const selectEl = document.getElementById('settings-program-select');
  if (!selectEl || selectEl.options.length > 0) return;
  selectEl.innerHTML = PROGRAM_EDITOR_OPTIONS
    .map((opt) => `<option value="${escapeAttr(opt.key)}">${escapeHtml(opt.label)}</option>`)
    .join('');
}

function getSelectedProgramObject(merged, selectedKey) {
  const meta = PROGRAM_EDITOR_OPTIONS.find((opt) => opt.key === selectedKey) || PROGRAM_EDITOR_OPTIONS[0];
  if (meta.subKey) {
    return merged[meta.group]?.subPrograms?.[meta.subKey] || {};
  }
  return merged[meta.group] || {};
}

function populateProgramEditor() {
  initProgramSelector();
  const selectedKey = document.getElementById('settings-program-select')?.value || PROGRAM_EDITOR_OPTIONS[0].key;
  const merged = mergeProgramsData(programData, settingsMap[SITE_SETTING_KEYS.PROGRAMS]);
  const course = getSelectedProgramObject(merged, selectedKey);

  setInputValue('cfg-prog-title', course.title || '');
  setInputValue('cfg-prog-badge', course.badge || '');
  setInputValue('cfg-prog-desc', course.description || '');
  setInputValue('cfg-prog-outcomes', (course.outcomes || []).join('\n'));
  setInputValue('cfg-prog-duration', String(course.duration || '').replace(/<br\s*\/?>/gi, ' | '));
  setInputValue('cfg-prog-curriculum', course.curriculum || '');
  setInputValue('cfg-prog-schedule', course.schedule || '');
  setInputValue('cfg-prog-image-url', course.image || '');
  setInputValue('cfg-prog-image-file', '');
}

async function saveProgramOverride(event) {
  event.preventDefault();
  const btn = document.getElementById('btn-save-program');
  if (btn) btn.disabled = true;
  let uploadedPath = null;

  try {
    const selectedKey = document.getElementById('settings-program-select')?.value || PROGRAM_EDITOR_OPTIONS[0].key;
    const uploaded = await uploadImageIfSelected('cfg-prog-image-file');
    uploadedPath = uploaded?.filePath || null;

    const currentOverrides = settingsMap[SITE_SETTING_KEYS.PROGRAMS] && typeof settingsMap[SITE_SETTING_KEYS.PROGRAMS] === 'object'
      ? { ...settingsMap[SITE_SETTING_KEYS.PROGRAMS] }
      : {};

    currentOverrides[selectedKey] = {
      title: getTrimmedValue('cfg-prog-title'),
      badge: getTrimmedValue('cfg-prog-badge'),
      description: getTrimmedValue('cfg-prog-desc'),
      outcomes: (document.getElementById('cfg-prog-outcomes')?.value || '')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
      duration: getTrimmedValue('cfg-prog-duration'),
      curriculum: getTrimmedValue('cfg-prog-curriculum'),
      schedule: getTrimmedValue('cfg-prog-schedule'),
      image: uploaded ? uploaded.publicUrl : getTrimmedValue('cfg-prog-image-url')
    };

    const { error } = await SiteSettingsAPI.upsert(SITE_SETTING_KEYS.PROGRAMS, currentOverrides);
    if (error) {
      await MediaAPI.safeRemoveFromSupabase(uploadedPath, 'dọn ảnh khóa học mồ côi');
      throw error;
    }

    settingsMap[SITE_SETTING_KEYS.PROGRAMS] = currentOverrides;
    populateProgramEditor();
    alert('Đã lưu thay đổi khóa học thành công!');
  } catch (err) {
    alert('Không thể lưu khóa học: ' + (err?.message || err));
  } finally {
    if (btn) btn.disabled = false;
  }
}

function renderSocialProofEditors() {
  const facilitiesEl = document.getElementById('settings-facilities-list');
  if (facilitiesEl) {
    facilitiesEl.innerHTML = workingFacilities
      .map((item, idx) => `
        <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2" data-facility-item="${idx}">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-slate-600">Phòng học #${idx + 1}</span>
            <button type="button" data-remove-facility="${idx}" class="text-xs text-red-600 hover:underline cursor-pointer">Xóa</button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
            <input type="text" data-fac-field="title" value="${escapeAttr(item.title)}" placeholder="Tên phòng học" class="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs" />
            <input type="text" data-fac-field="desc" value="${escapeAttr(item.desc)}" placeholder="Mô tả ngắn" class="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs" />
            <input type="text" data-fac-field="image" value="${escapeAttr(item.image)}" placeholder="URL ảnh phòng học" class="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs" />
            <input type="file" data-fac-file="${idx}" accept="image/*" class="text-xs text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:bg-amber-500 file:text-white cursor-pointer" />
          </div>
        </div>
      `)
      .join('');
  }

  const testimonialsEl = document.getElementById('settings-testimonials-list');
  if (testimonialsEl) {
    testimonialsEl.innerHTML = workingTestimonials
      .map((item, idx) => `
        <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2" data-testimonial-item="${idx}">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-slate-600">Nhận xét #${idx + 1}</span>
            <button type="button" data-remove-testimonial="${idx}" class="text-xs text-red-600 hover:underline cursor-pointer">Xóa</button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
            <input type="text" data-testi-field="tag" value="${escapeAttr(item.tag)}" placeholder="Nhóm môn (VD: Luyện Chữ Đẹp)" class="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs" />
            <input type="text" data-testi-field="parentName" value="${escapeAttr(item.parentName)}" placeholder="Tên phụ huynh" class="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs" />
            <input type="text" data-testi-field="parentMeta" value="${escapeAttr(item.parentMeta)}" placeholder="VD: PH bé An · Lớp 3" class="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs" />
          </div>
          <textarea rows="2" data-testi-field="quote" placeholder="Lời chia sẻ của phụ huynh..." class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs">${escapeHtml(item.quote)}</textarea>
        </div>
      `)
      .join('');
  }
}

function collectSocialProofDraft() {
  const facilities = [...document.querySelectorAll('[data-facility-item]')].map((row) => ({
    title: (row.querySelector('[data-fac-field="title"]')?.value || '').trim(),
    desc: (row.querySelector('[data-fac-field="desc"]')?.value || '').trim(),
    image: (row.querySelector('[data-fac-field="image"]')?.value || '').trim()
  }));

  const testimonials = [...document.querySelectorAll('[data-testimonial-item]')].map((row) => ({
    tag: (row.querySelector('[data-testi-field="tag"]')?.value || '').trim(),
    parentName: (row.querySelector('[data-testi-field="parentName"]')?.value || '').trim(),
    parentMeta: (row.querySelector('[data-testi-field="parentMeta"]')?.value || '').trim(),
    quote: (row.querySelector('[data-testi-field="quote"]')?.value || '').trim()
  }));

  return { facilities, testimonials };
}

async function saveSocialProof() {
  const btn = document.getElementById('btn-save-social-proof');
  if (btn) btn.disabled = true;
  const uploadedPaths = [];

  try {
    const draft = collectSocialProofDraft();
    const facilityRows = [...document.querySelectorAll('[data-facility-item]')];
    for (let i = 0; i < facilityRows.length; i += 1) {
      const fileInput = facilityRows[i].querySelector('[data-fac-file]');
      const file = fileInput?.files?.[0] || null;
      if (file) {
        const uploaded = await MediaAPI.uploadImageToSupabase(file, 'settings', 1200, 0.84);
        uploadedPaths.push(uploaded.filePath);
        draft.facilities[i].image = uploaded.publicUrl;
      }
    }

    const payload = {
      facilities: draft.facilities.filter((f) => f.title && f.image),
      testimonials: draft.testimonials.filter((t) => t.parentName && t.quote)
    };

    const { error } = await SiteSettingsAPI.upsert(SITE_SETTING_KEYS.SOCIAL_PROOF, payload);
    if (error) {
      for (const path of uploadedPaths) {
        await MediaAPI.safeRemoveFromSupabase(path, 'dọn ảnh cơ sở mồ côi');
      }
      throw error;
    }

    settingsMap[SITE_SETTING_KEYS.SOCIAL_PROOF] = payload;
    const merged = mergeSocialProof(payload);
    workingFacilities = merged.facilities;
    workingTestimonials = merged.testimonials;
    renderSocialProofEditors();
    alert('Đã lưu Cơ sở vật chất & Cảm nhận phụ huynh!');
  } catch (err) {
    alert('Không thể lưu Cơ sở & Cảm nhận: ' + (err?.message || err));
  } finally {
    if (btn) btn.disabled = false;
  }
}

function renderFaqEditor() {
  const listEl = document.getElementById('settings-faq-list');
  if (!listEl) return;
  listEl.innerHTML = workingFaqs
    .map((item, idx) => `
      <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2" data-faq-item="${idx}">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-bold text-slate-600">Câu hỏi #${idx + 1}</span>
          <button type="button" data-remove-faq="${idx}" class="text-xs text-red-600 hover:underline cursor-pointer">Xóa</button>
        </div>
        <input type="hidden" data-faq-field="id" value="${escapeAttr(item.id || `faq_custom_${idx + 1}`)}" />
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
          <input type="text" data-faq-field="shortLabel" value="${escapeAttr(item.shortLabel || '')}" placeholder="Nhãn nút bấm ngắn" class="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs" />
          <input type="text" data-faq-field="keywords" value="${escapeAttr((item.keywords || []).join(', '))}" placeholder="Từ khóa cách bởi dấu phẩy" class="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs" />
        </div>
        <input type="text" data-faq-field="question" value="${escapeAttr(item.question || '')}" placeholder="Câu hỏi đầy đủ" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs" />
        <textarea rows="3" data-faq-field="answer" placeholder="Câu trả lời tự động (xuống dòng tự nhiên)..." class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs">${escapeHtml(item.answer || '')}</textarea>
      </div>
    `)
    .join('');
}

function collectFaqDraft() {
  return [...document.querySelectorAll('[data-faq-item]')].map((row, idx) => ({
    id: (row.querySelector('[data-faq-field="id"]')?.value || `faq_custom_${idx + 1}`).trim(),
    shortLabel: (row.querySelector('[data-faq-field="shortLabel"]')?.value || '').trim(),
    question: (row.querySelector('[data-faq-field="question"]')?.value || '').trim(),
    answer: (row.querySelector('[data-faq-field="answer"]')?.value || '').trim(),
    keywords: (row.querySelector('[data-faq-field="keywords"]')?.value || '')
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean)
  }));
}

async function saveFaqSettings() {
  const btn = document.getElementById('btn-save-faq');
  if (btn) btn.disabled = true;

  try {
    const cleaned = collectFaqDraft().filter((item) => item.shortLabel && item.answer);
    const { error } = await SiteSettingsAPI.upsert(SITE_SETTING_KEYS.FAQ, cleaned);
    if (error) throw error;

    settingsMap[SITE_SETTING_KEYS.FAQ] = cleaned;
    workingFaqs = cleaned;
    renderFaqEditor();
    alert('Đã lưu kịch bản Hỏi-Đáp Chatbox!');
  } catch (err) {
    alert('Không thể lưu Hỏi-Đáp Chatbox: ' + (err?.message || err));
  } finally {
    if (btn) btn.disabled = false;
  }
}

function hydrateWorkingCopies() {
  const socialProof = mergeSocialProof(settingsMap[SITE_SETTING_KEYS.SOCIAL_PROOF]);
  workingFacilities = socialProof.facilities.map((item) => ({ ...item }));
  workingTestimonials = socialProof.testimonials.map((item) => ({ ...item }));

  const rawFaqs = Array.isArray(settingsMap[SITE_SETTING_KEYS.FAQ]) && settingsMap[SITE_SETTING_KEYS.FAQ].length > 0
    ? settingsMap[SITE_SETTING_KEYS.FAQ]
    : faqKnowledgeBase;
  workingFaqs = rawFaqs.map((item) => ({
    ...item,
    answer: item.isPlainText ? item.answer : stripHtmlForEditor(item.answer),
    keywords: Array.isArray(item.keywords) ? [...item.keywords] : []
  }));
}

function renderAllSettingsPanels() {
  populatePageInfoForm();
  populateProgramEditor();
  renderSocialProofEditors();
  renderFaqEditor();
}

async function resetSettingKey(key) {
  if (!confirm('Khôi phục mục này về nội dung mặc định ban đầu?')) return;
  const { error } = await SiteSettingsAPI.remove(key);
  if (error) {
    alert('Không thể khôi phục mặc định: ' + error.message);
    return;
  }
  delete settingsMap[key];
  hydrateWorkingCopies();
  renderAllSettingsPanels();
  alert('Đã khôi phục về mặc định!');
}

export async function loadSiteSettingsAdmin() {
  const { data, error } = await SiteSettingsAPI.getAll();
  if (error) {
    toggleSchemaBanner(
      isMissingTableError(error),
      isMissingTableError(error)
        ? 'Cơ sở dữ liệu chưa có bảng site_settings. Hãy chạy migration trong backend/schema.sql để bật Cài đặt Trang không cần code.'
        : `Không thể tải cấu hình trang: ${error.message}`
    );
    settingsMap = {};
  } else {
    toggleSchemaBanner(false);
    settingsMap = rowsToSettingsMap(data);
  }

  hydrateWorkingCopies();
  renderAllSettingsPanels();
}

export function initSiteSettingsManager() {
  if (listenersBound) return;
  listenersBound = true;

  initProgramSelector();
  hydrateWorkingCopies();
  renderAllSettingsPanels();

  document.getElementById('settings-page-info-form')?.addEventListener('submit', savePageInfo);
  document.getElementById('settings-program-select')?.addEventListener('change', populateProgramEditor);
  document.getElementById('settings-program-form')?.addEventListener('submit', saveProgramOverride);
  document.getElementById('btn-save-social-proof')?.addEventListener('click', saveSocialProof);
  document.getElementById('btn-save-faq')?.addEventListener('click', saveFaqSettings);

  document.getElementById('btn-add-facility')?.addEventListener('click', () => {
    const draft = collectSocialProofDraft();
    workingFacilities = [...draft.facilities, { title: '', desc: '', image: '' }];
    workingTestimonials = draft.testimonials;
    renderSocialProofEditors();
  });

  document.getElementById('btn-add-testimonial')?.addEventListener('click', () => {
    const draft = collectSocialProofDraft();
    workingFacilities = draft.facilities;
    workingTestimonials = [...draft.testimonials, { tag: 'Phụ huynh chia sẻ', parentName: '', parentMeta: '', quote: '' }];
    renderSocialProofEditors();
  });

  document.getElementById('btn-add-faq')?.addEventListener('click', () => {
    workingFaqs = [...collectFaqDraft(), { id: `faq_custom_${Date.now()}`, shortLabel: '', question: '', answer: '', keywords: [] }];
    renderFaqEditor();
  });

  document.getElementById('panel-settings')?.addEventListener('click', (event) => {
    const subtabBtn = event.target.closest('[data-settings-subtab]');
    if (subtabBtn) {
      switchSettingsSubtab(subtabBtn.dataset.settingsSubtab);
      return;
    }

    const resetBtn = event.target.closest('[data-reset-setting]');
    if (resetBtn) {
      resetSettingKey(resetBtn.dataset.resetSetting);
      return;
    }

    const rmFac = event.target.closest('[data-remove-facility]');
    if (rmFac) {
      const draft = collectSocialProofDraft();
      workingFacilities = draft.facilities.filter((_, i) => i !== Number(rmFac.dataset.removeFacility));
      workingTestimonials = draft.testimonials;
      renderSocialProofEditors();
      return;
    }

    const rmTesti = event.target.closest('[data-remove-testimonial]');
    if (rmTesti) {
      const draft = collectSocialProofDraft();
      workingFacilities = draft.facilities;
      workingTestimonials = draft.testimonials.filter((_, i) => i !== Number(rmTesti.dataset.removeTestimonial));
      renderSocialProofEditors();
      return;
    }

    const rmFaq = event.target.closest('[data-remove-faq]');
    if (rmFaq) {
      workingFaqs = collectFaqDraft().filter((_, i) => i !== Number(rmFaq.dataset.removeFaq));
      renderFaqEditor();
    }
  });
}
