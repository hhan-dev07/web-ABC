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
        <div class="snap-start shrink-0 w-[85%] sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] bg-white rounded-3xl overflow-hidden shadow-lg shadow-amber-900/5 border border-amber-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between">
            <div>
                <div data-teacher-id="${safeTeacherId}" class="relative h-64 overflow-hidden bg-[#FFFBEB] cursor-pointer">
                    <img
                        src="${safeImg || safeFallback}"
                        onerror="this.onerror=null;this.src='${safeFallback}';"
                        alt="${safeName}"
                        class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/85 text-[#78350F] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm" title="Phóng to hồ sơ">
                        <i class="fa-solid fa-expand text-xs"></i>
                    </div>
                    <div class="absolute bottom-3 left-3 right-3">
                        <span class="inline-block max-w-full truncate ${teacher.badgeClass} text-[11px] font-bold px-3 py-1 rounded-full shadow">
                            ${escapeHtml(teacher.badge)}
                        </span>
                    </div>
                </div>

                <div class="p-5 pb-3">
                    <p class="text-[11px] font-bold uppercase tracking-wider ${teacher.themeColor} mb-1">${escapeHtml(teacher.subjectLabel)}</p>
                    <h3 data-teacher-id="${safeTeacherId}" class="font-display font-extrabold text-lg text-[#78350F] group-hover:text-[#EA580C] transition-colors mb-2 cursor-pointer">
                        ${safeName}
                    </h3>
                    <div class="flex items-start gap-2 text-xs font-medium mb-3 p-2.5 rounded-xl border ${teacher.boxBg}">
                        <i class="${teacher.icon} mt-0.5 shrink-0"></i>
                        <span class="line-clamp-2">${escapeHtml(teacher.degree)}</span>
                    </div>
                    <p class="text-xs text-slate-600 leading-relaxed line-clamp-3">
                        ${escapeHtml(teacher.summary)}
                    </p>
                </div>
            </div>

            <div class="px-5 pb-5 pt-3 mt-2 border-t border-slate-100 flex items-center justify-between">
                <button type="button" data-teacher-id="${safeTeacherId}" class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#EA580C] hover:text-[#78350F] transition-colors cursor-pointer">
                    <span>Xem chi tiết</span>
                    <i class="fa-solid fa-arrow-right text-xs"></i>
                </button>
                <a href="#dang-ky-form" class="text-xs font-semibold text-slate-500 hover:text-[#F97316] transition-colors">
                    Đăng ký học
                </a>
            </div>
        </div>
        `;
    }).join('');

    grid.scrollLeft = 0;
};

window.scrollTeachersCarousel = function (direction) {
    const grid = document.getElementById('teachers-grid');
    if (!grid) return;

    const scrollAmount = grid.clientWidth * 0.85;
    grid.scrollBy({
        left: direction * scrollAmount,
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
        activeBtn.className = 'teacher-filter-btn px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-[#F97316] text-white shadow-sm transition-all cursor-pointer';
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
    fetchTeachersFromSupabase();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTeachersSection);
} else {
    initTeachersSection();
}

