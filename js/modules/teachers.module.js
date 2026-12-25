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

async function fetchTeachersFromSupabase() {
    if (typeof TeachersAPI === 'undefined') return;
    try {
        const { data, error } = await TeachersAPI.getAll();

        if (error) {
            console.error('Lỗi tải danh sách giáo viên từ Supabase:', error.message);
            return;
        }

        if (Array.isArray(data) && data.length > 0) {
            const dbTeachers = data.map(row => {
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
                    image: row.image_url || theme.fallbackImg,
                    fallbackImg: theme.fallbackImg
                };
            });

            // Đưa giáo viên mới thêm trên Supabase lên đầu, giữ nguyên Giám đốc điều hành & giáo viên gốc phía sau
            teachersList.splice(0, teachersList.length, ...dbTeachers, ...defaultStaticTeachers);
            window.renderTeachersGrid();
        }
    } catch (err) {
        console.error('Không thể kết nối bảng teachers:', err);
    }
}

let currentTeacherFilter = 'all';

window.renderTeachersGrid = function () {
    const grid = document.getElementById('teachers-grid');
    if (!grid) return;

    const staffTeachers = teachersList.filter(t => t.id !== 'gv-leader');

    const filtered = currentTeacherFilter === 'all'
        ? staffTeachers
        : staffTeachers.filter(t => t.category === currentTeacherFilter);

    grid.innerHTML = filtered.map(teacher => {
        const safeTeacherId = escapeHtml(teacher.id);
        const safeImg = escapeAttrUrl(teacher.image);
        const safeFallback = escapeAttrUrl(teacher.fallbackImg);
        const safeName = escapeHtml(teacher.name);

        return `
        <article data-teacher-id="${safeTeacherId}"
            class="snap-center shrink-0 w-[72vw] max-w-[285px] sm:w-[250px] md:w-[270px] lg:w-[285px] group cursor-pointer flex flex-col">
            <div class="relative aspect-[3/4] w-full rounded-3xl overflow-hidden bg-amber-50/70 shadow-sm border border-slate-200/70 group-hover:shadow-soft group-hover:-translate-y-1 transition-all duration-300">
                <img
                    src="${safeImg || safeFallback}"
                    onerror="this.onerror=null;this.src='${safeFallback}';"
                    alt="${safeName}"
                    draggable="false"
                    class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                />
                <div class="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 via-black/10 to-transparent pointer-events-none"></div>
                <div class="absolute bottom-3.5 left-3.5 right-3.5">
                    <span class="inline-flex items-center gap-1.5 max-w-full truncate bg-slate-900/70 backdrop-blur-sm text-white text-[11px] font-semibold px-3 py-1.5 rounded-full shadow">
                        <i class="fa-solid fa-award text-[10px] text-[#FDE68A] shrink-0"></i>
                        <span class="truncate">${escapeHtml(teacher.badge)}</span>
                    </span>
                </div>
            </div>

            <div class="pt-4 px-1 min-w-0">
                <h3 class="font-display font-extrabold text-lg text-[#451A03] group-hover:text-[#DC2626] transition-colors truncate">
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
};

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
        btn.className = 'teacher-filter-btn px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-[#FFFBEB] text-[#78350F] border border-amber-200 hover:bg-amber-100 transition-all cursor-pointer';
    });
    const activeBtn = document.getElementById(`teacher-filter-${category}`);
    if (activeBtn) {
        activeBtn.className = 'teacher-filter-btn px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-[#DC2626] text-white shadow-sm transition-all cursor-pointer';
    }
    window.renderTeachersGrid();
};

window.openTeacherDetail = function (teacherId) {
    const teacher = teachersList.find(t => t.id === teacherId);
    if (!teacher) return;

    const modal = document.getElementById('teacher-detail-modal');
    const body = document.getElementById('teacher-detail-body');
    if (!modal || !body) return;

    const bioParagraphs = (teacher.bio || '')
        .split('\n')
        .filter(p => p.trim() !== '')
        .map(p => `<p class="text-sm sm:text-base text-slate-700 leading-relaxed">${escapeHtml(p)}</p>`)
        .join('');

    const safeImg = escapeAttrUrl(teacher.image);
    const safeFallback = escapeAttrUrl(teacher.fallbackImg);
    const safeName = escapeHtml(teacher.name);

    body.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-5 gap-6 p-6 sm:p-8 pt-2">
            <div class="sm:col-span-2">
                <div class="aspect-[3/4] rounded-2xl overflow-hidden bg-[#FFFBEB] border border-amber-200 shadow-md">
                    <img
                        src="${safeImg || safeFallback}"
                        onerror="this.onerror=null;this.src='${safeFallback}';"
                        alt="${safeName}"
                        class="w-full h-full object-cover object-top"
                    />
                </div>
                <div class="mt-3 text-center">
                    <span class="inline-block ${teacher.badgeClass} text-xs font-bold px-3.5 py-1.5 rounded-full shadow-sm">
                        ${escapeHtml(teacher.badge)}
                    </span>
                </div>
            </div>

            <div class="sm:col-span-3 flex flex-col justify-between space-y-4">
                <div class="space-y-3">
                    <p class="text-xs font-bold uppercase tracking-wider ${teacher.themeColor}">${escapeHtml(teacher.subjectLabel)}</p>
                    <h3 class="font-display font-extrabold text-2xl text-[#78350F]">${safeName}</h3>

                    <div class="flex items-start gap-2.5 text-xs sm:text-sm font-semibold p-3 rounded-xl border ${teacher.boxBg}">
                        <i class="${teacher.icon} mt-0.5 shrink-0"></i>
                        <span>${escapeHtml(teacher.degree)}</span>
                    </div>

                    <div class="pt-2 border-t border-slate-100 space-y-2.5">
                        ${bioParagraphs}
                    </div>
                </div>

                <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
                    <a href="#dang-ky-form" onclick="closeTeacherDetail()" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all">
                        <span>Đăng ký học với Thầy/Cô</span>
                        <i class="fa-solid fa-arrow-right text-xs"></i>
                    </a>
                    <button type="button" onclick="closeTeacherDetail()" class="px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-colors cursor-pointer">
                        Đóng
                    </button>
                </div>
            </div>
        </div>
        `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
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
    fetchTeachersFromSupabase();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTeachersSection);
} else {
    initTeachersSection();
}

