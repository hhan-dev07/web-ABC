// Sources: backend/schema.sql (public.facilities); src/shared/api/facilities.api.js
import { FacilitiesAPI } from '../shared/api/facilities.api.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';

const FACILITIES_INITIAL_LIMIT = 8; // 4 ảnh/hàng x 2 hàng

let facilitiesList = [];
let facilitiesLoaded = false;
let isFacilitiesExpanded = false;

function updateFacilitiesMoreButton(totalCount) {
  const wrap = document.getElementById('facilities-more-wrap');
  const label = document.getElementById('facilities-more-label');
  const icon = document.getElementById('facilities-more-icon');
  if (!wrap || !label || !icon) return;

  if (totalCount <= FACILITIES_INITIAL_LIMIT) {
    wrap.className = 'mt-6 text-center hidden';
    return;
  }

  wrap.className = 'mt-6 text-center block';
  if (isFacilitiesExpanded) {
    label.textContent = 'Thu gọn ảnh cơ sở vật chất';
    icon.className = 'fa-solid fa-chevron-up text-[11px] text-amber-200 transition-transform';
  } else {
    label.textContent = `Xem thêm ảnh cơ sở vật chất (${totalCount})`;
    icon.className = 'fa-solid fa-chevron-down text-[11px] text-amber-200 transition-transform';
  }
}

function renderFacilitiesGrid() {
  const grid = document.getElementById('facility-carousel');
  if (!grid) return;

  grid.dataset.managedBy = 'facilities';

  if (!facilitiesLoaded) {
    grid.innerHTML = `
      <div class="w-full sm:col-span-2 lg:col-span-4 text-center py-8 text-amber-100/80 text-sm">
        <i class="fa-solid fa-spinner fa-spin mr-2 text-[#FBBF24]"></i>Đang tải hình ảnh cơ sở vật chất...
      </div>
    `;
    updateFacilitiesMoreButton(0);
    return;
  }

  const validItems = facilitiesList.filter((item) => item && item.image_url && isSafeUrl(item.image_url));
  if (validItems.length === 0) {
    grid.innerHTML = `
      <div class="w-full sm:col-span-2 lg:col-span-4 text-center py-8 rounded-2xl border border-white/15 bg-white/5 text-amber-100/85 text-sm">
        Chưa có hình ảnh cơ sở vật chất nào được đăng tải.
      </div>
    `;
    updateFacilitiesMoreButton(0);
    return;
  }

  const visibleItems = isFacilitiesExpanded ? validItems : validItems.slice(0, FACILITIES_INITIAL_LIMIT);

  grid.innerHTML = visibleItems
    .map((item) => {
      const safeImg = escapeAttr(item.image_url);
      const safeTitle = escapeAttr(item.title || 'Cơ sở vật chất Trung Tâm ABC');
      const safeDesc = escapeAttr(item.description || '');

      return `
        <button type="button"
          data-lightbox-src="${safeImg}"
          data-lightbox-title="${safeTitle}"
          data-lightbox-desc="${safeDesc}"
          class="shrink-0 snap-start w-[82%] sm:w-auto min-w-[230px] sm:min-w-0 group relative rounded-2xl overflow-hidden aspect-[16/10] text-left cursor-pointer border border-white/15 hover:border-[#FBBF24]/70 transition-all focus:outline-none focus:ring-2 focus:ring-amber-300">
          <img src="${safeImg}"
            data-fallback-src="https://placehold.co/600x400/92400E/FFFFFF?text=Co+So+Vat+Chat+ABC"
            alt="${safeTitle}" loading="lazy"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"></div>
          <p class="absolute bottom-3 left-3.5 right-3.5 font-semibold text-xs sm:text-[13px] text-white leading-snug line-clamp-2">
            ${escapeHtml(item.title || 'Cơ sở vật chất Trung Tâm ABC')}
          </p>
        </button>
      `;
    })
    .join('');

  updateFacilitiesMoreButton(validItems.length);
}

async function fetchFacilities() {
  try {
    const { data, error } = await FacilitiesAPI.getAll(true);
    facilitiesList = !error && Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn('[facilities] Không thể tải dữ liệu cơ sở vật chất:', err);
    facilitiesList = [];
  }
  facilitiesLoaded = true;
  renderFacilitiesGrid();
}

export function initFacilities() {
  renderFacilitiesGrid();

  document.addEventListener('click', (event) => {
    const moreBtn = event.target.closest('[data-facilities-action="toggle-more"]');
    if (!moreBtn) return;
    isFacilitiesExpanded = !isFacilitiesExpanded;
    renderFacilitiesGrid();
  });

  fetchFacilities();
}
