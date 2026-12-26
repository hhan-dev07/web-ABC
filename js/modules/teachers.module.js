// Teachers grid rendering, carousel, Supabase sync and detail modal
function mapTeacherTheme(category) {
    if (category === 'van-hoa') {
        return {
            badgeClass: 'bg-[#78350F] text-white',
            themeColor: 'text-[#1A73E8]',
            boxBg: 'bg-blue-50/70 border-blue-100 text-slate-800',
            icon: 'fa-solid fa-book-open text-[#1A73E8]',
            fallbackImg: 'https://placehold.co/600x450/1A73E8/FFFFFF?text=Giao+Vien+Van+Hoa+ABC'
        };
    }
    if (category === 'nang-khieu') {
        return {
            badgeClass: 'bg-[#43A047] text-white',
            themeColor: 'text-[#43A047]',
            boxBg: 'bg-emerald-50/70 border-emerald-100 text-slate-800',
            icon: 'fa-solid fa-trophy text-[#43A047]',
            fallbackImg: 'https://placehold.co/600x450/43A047/FFFFFF?text=Giao+Vien+Nang+Khieu+ABC'
        };
    }
    return {
        badgeClass: 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white',
        themeColor: 'text-[#F97316]',
        boxBg: 'bg-[#FFFBEB] border-amber-100 text-amber-950',
        icon: 'fa-solid fa-graduation-cap text-[#F97316]',
        fallbackImg: 'https://placehold.co/600x450/F97316/FFFFFF?text=Giao+Vien+Tieu+Hoc+ABC'
    };
}

function normalizeTeacherHighlights(rawHighlights, teacher) {
    if (Array.isArray(rawHighlights)) {
        const cleaned = rawHighlights.map(s => String(s || '').trim()).filter(Boolean);
        if (cleaned.length > 0) return cleaned.slice(0, 4);
    } else if (typeof rawHighlights === 'string' && rawHighlights.trim()) {
        const cleaned = rawHighlights.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        if (cleaned.length > 0) return cleaned.slice(0, 4);
    }

    const fallback = [];
    if (teacher?.badge) fallback.push(teacher.badge);
    if (teacher?.degree) fallback.push(teacher.degree);
    if (teacher?.subjectLabel) fallback.push(teacher.subjectLabel);
    if (teacher?.summary) fallback.push(teacher.summary);
    return fallback.map(s => String(s || '').trim()).filter(Boolean).slice(0, 4);
}

function normalizeTeacherGallery(rawGallery) {
    if (!Array.isArray(rawGallery)) return [];
    return rawGallery
        .map(item => {
            if (typeof item === 'string') return { url: item.trim(), path: '', caption: '' };
            if (item && typeof item === 'object' && item.url) {
                return {
                    url: String(item.url).trim(),
                    path: String(item.path || '').trim(),
                    caption: String(item.caption || '').trim()
                };
            }
            return null;
        })
        .filter(item => item && item.url);
}

function buildTeacherHighlightItemHTML(line, idx) {
    const icons = ['fa-solid fa-award', 'fa-solid fa-graduation-cap', 'fa-solid fa-star', 'fa-solid fa-circle-check'];
    const iconClass = icons[idx % icons.length];
    const raw = String(line || '').trim();
    const parts = raw.split(/\s+[–•-]\s+|:\s+/);
    let contentHtml = escapeHtml(raw);
    if (parts.length >= 2 && parts[0].length <= 36) {
        contentHtml = `<strong class="font-extrabold text-white">${escapeHtml(parts[0])}</strong> <span class="text-white/90">${escapeHtml(raw.slice(parts[0].length))}</span>`;
    } else {
        const words = raw.split(/\s+/);
        if (words.length >= 4) {
            const lead = words.slice(0, 2).join(' ');
            const rest = words.slice(2).join(' ');
            contentHtml = `<strong class="font-extrabold text-white">${escapeHtml(lead)}</strong> <span class="text-white/90">${escapeHtml(rest)}</span>`;
        }
    }
    return `
        <li class="flex items-start gap-2.5 text-xs leading-snug text-white">
            <i class="${iconClass} text-[#FDE68A] mt-0.5 shrink-0 text-[11px]"></i>
            <span class="line-clamp-2">${contentHtml}</span>
        </li>
    `;
}

let teachersLoaded = false;

async function fetchTeachersFromSupabase() {
    if (typeof TeachersAPI === 'undefined') return;
    try {
        const { data, error } = await TeachersAPI.getAll();

        if (error) {
            console.error('Lỗi tải danh sách giáo viên từ Supabase:', error.message);
            teachersLoaded = true;
            window.renderTeachersGrid();
            return;
        }

        const rows = Array.isArray(data) ? data : [];
        const dbTeachers = rows.map(row => {
            const theme = mapTeacherTheme(row.category);
            return {
                id: 'gv-db-' + row.id,
                category: row.category || 'chu-dep',
                subjectLabel: row.subject_label,
                badge: row.badge,
                badgeClass: theme.badgeClass,
                themeColor: theme.themeColor,
                boxBg: theme.boxBg,
                icon: theme.icon,
                name: row.name,
                degree: row.degree,
                summary: row.summary,
                bio: row.bio,
                quote: row.quote || '',
                isPinned: Boolean(row.is_pinned),
                highlights: normalizeTeacherHighlights(row.highlights, {
                    badge: row.badge,
                    degree: row.degree,
                    subjectLabel: row.subject_label,
                    summary: row.summary
                }),
                galleryImages: normalizeTeacherGallery(row.gallery_images),
                image: row.image_url || theme.fallbackImg,
                fallbackImg: theme.fallbackImg
            };
        });

        teachersList.splice(0, teachersList.length, ...dbTeachers);
        teachersLoaded = true;
        window.renderTeachersGrid();
    } catch (err) {
        console.error('Không thể kết nối bảng teachers:', err);
        teachersLoaded = true;
        window.renderTeachersGrid();
    }
}

let currentTeacherFilter = 'all';

function renderPinnedTeachers() {
    const wrap = document.getElementById('pinned-teachers-wrap');
    if (!wrap) return;

    const pinned = teachersList.filter(t => t.isPinned);
    if (pinned.length === 0) {
        wrap.innerHTML = '';
        wrap.classList.add('hidden');
        return;
    }

    wrap.classList.remove('hidden');
    wrap.innerHTML = pinned.map(teacher => {
        const safeImg = escapeAttrUrl(teacher.image);
        const safeFallback = escapeAttrUrl(teacher.fallbackImg);
        const safeName = escapeHtml(teacher.name);
        const profileHref = `teacher.html?id=${encodeURIComponent(teacher.id)}`;
        const highlights = normalizeTeacherHighlights(teacher.highlights, teacher).slice(0, 3);
        const highlightsHtml = highlights.map((line, idx) => buildTeacherHighlightItemHTML(line, idx)).join('');

        return `
        <a href="${profileHref}" data-teacher-leader="1"
          class="teacher-card group block relative bg-gradient-to-br from-[#FFFBEB] via-white to-[#FFF7ED]/80 rounded-3xl p-5 sm:p-7 border border-[#FED7AA]/90 shadow-soft hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer">
          <div class="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-amber-200/30 blur-2xl pointer-events-none"></div>
          <div class="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-orange-200/25 blur-2xl pointer-events-none"></div>

          <div class="relative flex flex-col sm:flex-row gap-5 sm:gap-7 items-center">
            <div class="w-44 sm:w-48 shrink-0">
              <div class="teacher-card-frame relative aspect-[3/4] rounded-3xl overflow-hidden border-4 border-white shadow-soft bg-amber-100 transition-all duration-300">
                <img src="${safeImg || safeFallback}"
                  onerror="this.onerror=null;this.src='${safeFallback}';"
                  alt="${safeName}"
                  class="teacher-card-img w-full h-full object-cover object-top transition-transform duration-500" />

                <div class="teacher-card-badge absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#451A03]/90 via-[#451A03]/45 to-transparent p-3 text-center transition-all duration-300">
                  <span class="inline-flex items-center gap-1.5 max-w-full truncate bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full shadow">
                    <i class="fa-solid fa-crown text-[9px] shrink-0"></i>
                    <span class="truncate">${escapeHtml(teacher.badge)}</span>
                  </span>
                </div>

                <div class="teacher-card-overlay absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/70 to-slate-900/15 opacity-0 transition-opacity duration-300 flex flex-col justify-end p-3.5 text-left pointer-events-none">
                  <ul class="teacher-card-highlights space-y-2 text-[11px] leading-snug text-white translate-y-2 transition-transform duration-300">
                    ${highlightsHtml}
                  </ul>
                </div>
              </div>
            </div>

            <div class="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
              <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100/80 border border-[#FDE68A] text-[#78350F] text-[11px] font-extrabold uppercase tracking-wider">
                <i class="fa-solid fa-star text-[#F97316]"></i>
                <span>${escapeHtml(teacher.subjectLabel)}</span>
              </div>

              <h3 class="teacher-card-name font-display font-extrabold text-2xl sm:text-3xl text-[#451A03] transition-colors tracking-tight">
                ${safeName}
              </h3>
              <p class="text-sm font-bold text-[#EA580C]">
                ${escapeHtml(teacher.degree)}
              </p>
              <p class="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                ${escapeHtml(teacher.summary)}
              </p>
              <p class="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] pt-1">
                <span>Bấm vào để xem trang Profile chi tiết</span>
                <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
              </p>
            </div>
          </div>
        </a>
        `;
    }).join('');
}

window.renderTeachersGrid = function () {
    renderPinnedTeachers();

    const grid = document.getElementById('teachers-grid');
    if (!grid) return;

    if (!teachersLoaded) {
        grid.innerHTML = `
          <div class="w-full shrink-0 text-center py-12 text-slate-400 text-sm">
            <i class="fa-solid fa-spinner fa-spin mr-2 text-[#F97316]"></i>Đang tải danh sách giáo viên...
          </div>
        `;
        return;
    }

    const staffTeachers = teachersList.filter(t => !t.isPinned);

    const filtered = currentTeacherFilter === 'all'
        ? staffTeachers
        : staffTeachers.filter(t => t.category === currentTeacherFilter);

    if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="w-full shrink-0 text-center py-12 bg-[#FFFBEB] rounded-3xl border border-amber-200 px-4">
            <p class="text-slate-600 text-sm font-medium">Chưa có giáo viên nào trong bộ môn này.</p>
          </div>
        `;
        grid.scrollLeft = 0;
        return;
    }

    grid.innerHTML = filtered.map(teacher => {
        const safeTeacherId = escapeHtml(teacher.id);
        const safeImg = escapeAttrUrl(teacher.image);
        const safeFallback = escapeAttrUrl(teacher.fallbackImg);
        const safeName = escapeHtml(teacher.name);
        const highlights = normalizeTeacherHighlights(teacher.highlights, teacher);
        const highlightsHtml = highlights.map((line, idx) => buildTeacherHighlightItemHTML(line, idx)).join('');

        return `
        <article data-teacher-id="${safeTeacherId}"
            class="teacher-card snap-center shrink-0 w-[72vw] max-w-[285px] sm:w-[250px] md:w-[270px] lg:w-[285px] cursor-pointer flex flex-col">
            <div class="teacher-card-frame relative aspect-[3/4] w-full rounded-3xl overflow-hidden bg-amber-50/70 shadow-sm border border-slate-200/70 transition-all duration-300">
                <img
                    src="${safeImg || safeFallback}"
                    onerror="this.onerror=null;this.src='${safeFallback}';"
                    alt="${safeName}"
                    draggable="false"
                    class="teacher-card-img w-full h-full object-cover object-top transition-transform duration-500 pointer-events-none"
                />

                <!-- Mặc định: Badge gọn góc dưới ảnh (tự mờ đi khi rê chuột hoặc lướt tới trên Mobile/iPad) -->
                <div class="teacher-card-badge absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 via-black/10 to-transparent pointer-events-none transition-all duration-300"></div>
                <div class="teacher-card-badge absolute bottom-3.5 left-3.5 right-3.5 transition-all duration-300 pointer-events-none">
                    <span class="inline-flex items-center gap-1.5 max-w-full truncate bg-slate-900/75 backdrop-blur-sm text-white text-[11px] font-semibold px-3 py-1.5 rounded-full shadow">
                        <i class="fa-solid fa-award text-[10px] text-[#FDE68A] shrink-0"></i>
                        <span class="truncate">${escapeHtml(teacher.badge)}</span>
                    </span>
                </div>

                <!-- Khi rê chuột (PC) hoặc lướt ngón tay tới vị trí (Mobile/iPad): Hiện thông tin nổi bật -->
                <div class="teacher-card-overlay absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/70 to-slate-900/15 opacity-0 transition-opacity duration-300 flex flex-col justify-end p-4 sm:p-5 pointer-events-none">
                    <ul class="teacher-card-highlights space-y-2.5 translate-y-2 transition-transform duration-300">
                        ${highlightsHtml}
                    </ul>
                    <div class="mt-3.5 pt-2.5 border-t border-white/20 flex items-center justify-between text-[11px] font-bold text-[#FDE68A]">
                        <span>Xem trang Profile riêng</span>
                        <i class="fa-solid fa-arrow-right text-[10px]"></i>
                    </div>
                </div>
            </div>

            <div class="pt-4 px-1 min-w-0">
                <h3 class="teacher-card-name font-display font-extrabold text-lg text-[#451A03] transition-colors truncate">
                    ${safeName}
                </h3>
                <p class="text-xs font-semibold ${teacher.themeColor} mt-0.5 truncate">${escapeHtml(teacher.subjectLabel)}</p>
                <p class="text-xs text-slate-500 mt-1 line-clamp-2 leading-snug">
                    ${escapeHtml(teacher.degree)}
                </p>
            </div>
        </article>
        `;
    }).join('');

    grid.scrollLeft = 0;
    if (typeof window.syncActiveTeacherCard === 'function') {
        requestAnimationFrame(window.syncActiveTeacherCard);
    }
};

function isTouchOrCompactViewport() {
    return window.matchMedia('(hover: none), (pointer: coarse)').matches || window.innerWidth < 1024;
}

window.syncActiveTeacherCard = function () {
    const grid = document.getElementById('teachers-grid');
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('.teacher-card'));
    if (cards.length === 0) return;

    if (!isTouchOrCompactViewport()) {
        cards.forEach(c => c.classList.remove('is-active'));
        return;
    }

    const gridRect = grid.getBoundingClientRect();
    const centerX = gridRect.left + gridRect.width / 2;
    let closestCard = null;
    let minDist = Infinity;

    cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        const cardCenterX = rect.left + rect.width / 2;
        const dist = Math.abs(cardCenterX - centerX);
        if (dist < minDist) {
            minDist = dist;
            closestCard = card;
        }
    });

    cards.forEach(card => {
        card.classList.toggle('is-active', card === closestCard);
    });
};

function setupTeachersTouchHighlight() {
    const grid = document.getElementById('teachers-grid');
    if (!grid || grid.dataset.touchBound === '1') return;
    grid.dataset.touchBound = '1';

    let scrollRaf = null;
    grid.addEventListener('scroll', () => {
        if (!isTouchOrCompactViewport()) return;
        if (scrollRaf) return;
        scrollRaf = requestAnimationFrame(() => {
            scrollRaf = null;
            window.syncActiveTeacherCard();
        });
    }, { passive: true });

    const setCardFromPoint = (clientX, clientY) => {
        if (!isTouchOrCompactViewport()) return;
        const target = document.elementFromPoint(clientX, clientY);
        const card = target ? target.closest('#teachers-grid .teacher-card') : null;
        if (!card) return;
        grid.querySelectorAll('.teacher-card').forEach(c => {
            c.classList.toggle('is-active', c === card);
        });
    };

    grid.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) {
            setCardFromPoint(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: true });

    grid.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches[0]) {
            setCardFromPoint(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: true });

    window.addEventListener('resize', () => {
        window.syncActiveTeacherCard();
    }, { passive: true });

    // Thẻ giáo viên được ghim: chạm vào trên Mobile/iPad cũng hiện nổi bật giống các giáo viên khác
    const pinnedWrap = document.getElementById('pinned-teachers-wrap');
    if (pinnedWrap) {
        pinnedWrap.addEventListener('touchstart', (e) => {
            if (!isTouchOrCompactViewport()) return;
            const card = e.target.closest('[data-teacher-leader="1"]');
            pinnedWrap.querySelectorAll('[data-teacher-leader="1"]').forEach(c => {
                c.classList.toggle('is-active', c === card);
            });
        }, { passive: true });
        document.addEventListener('touchstart', (e) => {
            if (isTouchOrCompactViewport() && !pinnedWrap.contains(e.target)) {
                pinnedWrap.querySelectorAll('[data-teacher-leader="1"]').forEach(c => {
                    c.classList.remove('is-active');
                });
            }
        }, { passive: true });
    }
}

function setupTeachersDragScroll() {
    const grid = document.getElementById('teachers-grid');
    if (!grid || grid.dataset.dragBound === '1') return;
    grid.dataset.dragBound = '1';

    let isDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let didDrag = false;

    grid.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        isDown = true;
        didDrag = false;
        startX = e.pageX - grid.offsetLeft;
        startScrollLeft = grid.scrollLeft;
        grid.classList.remove('scroll-smooth', 'snap-x', 'snap-mandatory');
    });

    const stopDragging = () => {
        if (!isDown) return;
        isDown = false;
        grid.classList.add('scroll-smooth', 'snap-x', 'snap-mandatory');
    };

    window.addEventListener('mouseup', stopDragging);
    grid.addEventListener('mouseleave', stopDragging);

    grid.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        const x = e.pageX - grid.offsetLeft;
        const walk = x - startX;
        if (Math.abs(walk) > 6) {
            didDrag = true;
            e.preventDefault();
            grid.scrollLeft = startScrollLeft - walk * 1.25;
        }
    });

    // Chặn mở modal nếu người dùng vừa kéo ngang chứ không phải click
    grid.addEventListener('click', (e) => {
        if (didDrag) {
            e.stopPropagation();
            e.preventDefault();
            didDrag = false;
        }
    }, true);
}

window.scrollTeachersCarousel = function (direction) {
    const grid = document.getElementById('teachers-grid');
    if (!grid) return;
    grid.scrollBy({
        left: direction * Math.max(260, grid.clientWidth * 0.7),
        behavior: 'smooth'
    });
};

window.filterTeachers = function (category) {
    currentTeacherFilter = category;
    document.querySelectorAll('.teacher-filter-btn').forEach(btn => {
        btn.className = 'teacher-filter-btn shrink-0 whitespace-nowrap px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-bold text-slate-500 hover:text-[#451A03] border border-transparent transition-all cursor-pointer';
    });
    const activeBtn = document.getElementById(`teacher-filter-${category}`);
    if (activeBtn) {
        activeBtn.className = 'teacher-filter-btn shrink-0 whitespace-nowrap px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-extrabold bg-white text-[#DC2626] shadow-sm border border-slate-200/80 transition-all cursor-pointer';
    }
    window.renderTeachersGrid();
};

window.openTeacherDetail = function (teacherId) {
    if (!teacherId) return;
    window.location.href = `teacher.html?id=${encodeURIComponent(teacherId)}`;
};

window.closeTeacherDetail = function () {
    const modal = document.getElementById('teacher-detail-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
};

function initTeachersSection() {
    window.renderTeachersGrid();
    setupTeachersDragScroll();
    setupTeachersTouchHighlight();
    fetchTeachersFromSupabase();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTeachersSection);
} else {
    initTeachersSection();
}

