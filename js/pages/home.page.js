
// Khai báo các hàm điều khiển toàn cục để các thuộc tính onclick trong HTML luôn gọi được ngay lập tức
const CH_PLAY_URL = "https://play.google.com/store/apps/details?id=com.abcedu.app";
const APP_STORE_URL = "https://apps.apple.com/us/app/abc-learning-hub/id6783284168";

function openSmartAppStore(event) {
    if (event) event.preventDefault();
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;

    if (/android/i.test(userAgent)) {
        window.open(CH_PLAY_URL, "_blank");
    } else if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
        window.open(APP_STORE_URL, "_blank");
    } else {
        const modal = document.getElementById("app-choice-modal");
        if (modal) {
            modal.classList.remove("hidden");
            modal.classList.add("flex");
        }
    }
}

function closeAppModal() {
    const modal = document.getElementById("app-choice-modal");
    if (modal) {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
    }
}

// Dữ liệu 4 Tab Chương trình đào tạo (Khối 3)
const programData = {
       'luyen-chu': {
        badge: 'Chuẩn Bộ GD&ĐT • Thế mạnh truyền thống ABC',
        badgeClass: 'bg-amber-100 text-[#78350F] border-amber-200',
        title: 'Luyện Chữ Đẹp & Củng Cố Kiến Thức',
        description: 'Không chỉ rèn chữ đẹp, chương trình còn kết hợp củng cố Tiếng Việt và Toán để con viết đúng, làm bài cẩn thận và tự tin hơn.',
        outcomes: [
            'Luyện chữ đẹp: Đúng mẫu, nét thanh – đậm đều, giữ vở sạch & tư thế ngồi chuẩn.',
            'Tiếng Việt: Tập chép, nghe viết, luyện từ và câu, đọc hiểu & đặt câu mạch lạc.',
            'Toán học: Vững cộng – trừ – nhân – chia, giải toán có lời văn & trình bày rõ ràng.',
            'Rèn nề nếp: Hình thành tính kiên trì, cẩn thận và chủ động khi làm bài.'
        ],
        duration: 'T2–T6: 08:00–10:00, 15:00–17:00<br>T2–T4–T6: 18:00–19:30, 19:30–21:00<br>T3–T5–T7: 18:00–19:30, 19:30–21:00<br>T7–CN: 08:00–10:00, 15:00–17:00',
        curriculum: 'Bộ vở luyện nét chuẩn Sư phạm ABC & Bút máy ngòi mài thanh đậm',
        image: 'images/ren-chu.jpg',
        fallbackImg: 'https://placehold.co/700x500/78350F/FFFFFF?text=Luyen+Chu+Dep+ABC',
        chatTag: 'Luyện chữ đẹp & Tiền Tiểu học'
    },

           'tieu-hoc': {
        badge: 'Lớp 1 – Lớp 5 • Trung Tâm ABC',
        badgeClass: 'bg-orange-100 text-[#EA580C] border-orange-200',
        title: 'Bồi Dưỡng Kiến Thức Tiểu Học (Lớp 1 – 5)',
        description: 'Chắc nền tảng đọc – viết – tính toán, giữ vở sạch đẹp và hình thành thói quen tự học theo từng khối lớp.',
        outcomes: [
            'Luyện chữ đẹp: Đúng mẫu, nét thanh – đậm, tư thế ngồi & cầm bút chuẩn.',
            'Tiếng Việt & Chính tả: Đọc lưu loát, giảm lỗi sai, từ vựng & đặt câu mạch lạc.',
            'Tập làm văn: Biết tìm ý, viết đoạn văn & bài văn rõ bố cục.',
            'Toán học: Vững phép tính, giải toán có lời văn, bồi dưỡng khá – giỏi & hỗ trợ mất gốc.',
            'Đồng hành 1-1: Sửa lỗi ngay trên lớp, theo dõi tiến bộ liên tục.'
        ],
        duration: 'các ngày trong tuần và ',
        curriculum: 'Giáo án Lớp 1–5 & phiếu ôn tập phân hóa ABC',
        schedule: 'Ca chiều tối trong tuần hoặc cuối tuần tiện đưa đón',
        image: 'images/lop-hoc.jpg',
        fallbackImg: 'https://placehold.co/700x500/EA580C/FFFFFF?text=Tieu+Hoc+ABC',
        chatTag: 'Bồi dưỡng kiến thức Tiểu học (Lớp 1 – 5)'
    },
    'van-hoa-6-9': {
        badge: 'Chuẩn GDPT mới • Kèm sát 1-1',
        badgeClass: 'bg-blue-50 text-[#1A73E8] border-blue-200',
        title: 'Bồi Dưỡng Văn Hóa THCS (Lớp 6 – 9)',
        description: 'Vững kiến thức Toán, Ngữ Văn, Tiếng Anh và KHTN; rèn tư duy giải bài và bứt phá điểm số theo từng khối lớp.',
        outcomes: [
            'Lấy lại gốc nhanh: Nắm bản chất chuyên đề Toán, Văn, Anh, KHTN.',
            'Kỹ năng làm bài: Đọc hiểu, viết văn mạch lạc, ngữ pháp & phản xạ Anh chuẩn.',
            'Phân lớp theo lực học: Cơ bản – Nâng cao, ôn tập bám sát kiểm tra & thi lớp 10.',
            'Đồng hành sát sao: Chấm chữa chi tiết, cập nhật tiến độ qua App ABC.'
        ],
        duration: 'Tất cả các ngày trong tuần',
        curriculum: 'Tài liệu biên soạn ABC bám sát SGK mới & đề thi các quận',
        schedule: 'Ca tối T2–cn (18:00–19:30 | 19:30–21:00) & lớp tăng cường cuối tuần',
        image: 'https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=800&q=80',
        fallbackImg: 'https://placehold.co/700x500/1A73E8/FFFFFF?text=Boi+Duong+THCS+6-9',
        chatTag: 'Văn hóa THCS (Lớp 6 – 9)'
    },


    'luyen-thi-thpt': {
        badge: 'Bứt phá điểm số • Chinh phục Đại học',
        badgeClass: 'bg-orange-50 text-[#EA580C] border-orange-200',
        title: 'Luyện Thi & Chuyên Sâu THPT (Lớp 10 – 12)',
        description: 'Ôn luyện chuyên sâu các môn Toán – Ngữ Văn – Tiếng Anh – Khoa học Tự nhiên (Vật Lý, Hóa Học, Sinh Học), rèn chiến thuật giải nhanh trắc nghiệm và viết luận.',
        outcomes: [
            'Hệ thống hóa toàn bộ chuyên đề trọng tâm lớp 10, 11, 12 bằng sơ đồ tư duy cô đọng.',
            'Thành thạo kỹ thuật phân tích đề, tối ưu thời gian làm bài thi học kỳ & thi Tốt nghiệp THPT.',
            'Thi thử định kỳ hàng tháng với cấu trúc chuẩn đề thi mới, chấm chữa chi tiết từng lỗi sai.'
        ],
        duration: 'Lộ trình theo học kỳ hoặc khóa luyện đề chuyên sâu 3–6 tháng',
        curriculum: 'Bộ chuyên đề luyện thi THPT Trung Tâm ABC & Ngân hàng đề chuẩn hóa',
        schedule: 'Ca tối T2–T6 (19:00–20:30) & Chiều Thứ 7 – Chủ Nhật (14:00–17:00)',
        image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
        fallbackImg: 'https://placehold.co/700x500/EA580C/FFFFFF?text=Luyen+Thi+THPT+10-12',
        chatTag: 'Luyện thi THPT 10 – 12'
    },
    'nang-khieu-ic3': {
        badge: 'Phát triển toàn diện • Thể chất – Tư duy – Nghệ thuật – Số hóa',
        badgeClass: 'bg-emerald-50 text-[#43A047] border-emerald-200',
        title: 'Các Bộ Môn Năng Khiếu & Kỹ Năng Phát Triển Toàn Diện',
        description: 'Ba/Mẹ hãy chọn từng bộ môn năng khiếu bên dưới để xem chi tiết chương trình huấn luyện, hình ảnh lớp học và lịch khai giảng.',
        defaultSubKey: 'co-vua',
        subPrograms: {
            'co-vua': {
                tabLabel: '♟️ Cờ vua',
                title: 'Bộ Môn Cờ Vua Tư Duy Chiến Lược',
                description: 'Phát triển tư duy logic, khả năng tập trung cao độ, rèn tính kiên nhẫn và bản lĩnh xử lý tình huống cho học sinh từ 5 – 15 tuổi.',
                outcomes: [
                    'Nắm vững luật chơi, các đòn chiến thuật khai cuộc – trung cuộc – tàn cuộc bài bản.',
                    'Rèn luyện khả năng quan sát đa chiều, tính toán trước nhiều nước đi và kiểm soát cảm xúc.',
                    'Cơ hội tham gia giao lưu cọ xát và thi đấu các giải Cờ vua học đường cấp Quận/Thành phố.'
                ],
                duration: '3 tháng / khóa (24 buổi – 2 buổi/tuần, 90 phút/buổi)',
                curriculum: 'Giáo trình Cờ vua thiếu nhi chuẩn Liên đoàn Cờ Việt Nam',
                schedule: 'Sáng/Chiều Thứ 7 – Chủ Nhật (08:30–10:00 hoặc 15:30–17:00)',
                image: 'images/co-vua.jpg',
                fallbackImg: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=700&q=80',
                chatTag: 'Năng khiếu - Cờ vua'
            },
            'vo-thuat': {
                tabLabel: '🥋 Võ thuật',
                title: 'Bộ Môn Võ Thuật Học Đường (Karate-Do)',
                description: 'Chương trình rèn luyện thể chất dẻo dai, kỹ năng tự vệ an toàn, tính kỷ luật tích cực và sự tự tin dưới sự hướng dẫn của HLV Cấp Quốc gia.',
                outcomes: [
                    'Tăng cường sức khỏe, độ dẻo dai, phản xạ nhanh nhẹn và giải tỏa căng thẳng sau giờ học.',
                    'Trang bị kỹ năng thoát hiểm, tự vệ an toàn trong các tình huống thực tế.',
                    'Xây dựng tác phong lễ phép, tính kỷ luật và tinh thần vượt khó kiên cường.'
                ],
                duration: '3 tháng / khóa (24 buổi – 2 buổi/tuần, thực hành 100% tại võ đường)',
                curriculum: 'Giáo án huấn luyện Võ thuật thiếu nhi chuẩn Quốc gia',
                schedule: 'Tối Thứ 3 – Thứ 5 (18:00–19:30) hoặc Sáng Thứ 7 – Chủ Nhật',
                image: 'images/vo-thuat.jpg',
                fallbackImg: 'https://placehold.co/700x500/43A047/FFFFFF?text=Lop+Vo+Thuat+ABC',
                chatTag: 'Năng khiếu - Võ thuật'
            },
            'hoi-hoa': {
                tabLabel: '🎨 Hội họa',
                title: 'Bộ Môn Hội Họa & Mỹ Thuật Sáng Tạo',
                description: 'Khơi dậy trí tưởng tượng phong phú, khả năng cảm thụ màu sắc và tư duy thẩm mỹ tự nhiên thông qua các chất liệu vẽ đa dạng.',
                outcomes: [
                    'Làm quen bố cục, phối màu hài hòa với màu sáp dầu, màu nước, màu Acrylic và ký họa.',
                    'Phát triển khả năng quan sát tinh tế, sự khéo léo của đôi tay và tư duy sáng tạo độc lập.',
                    'Hoàn thiện các tác phẩm trưng bày triển lãm cuối khóa và lưu giữ hồ sơ nghệ thuật cá nhân.'
                ],
                duration: '3 tháng / khóa (24 buổi – 2 buổi/tuần, đã bao gồm họa cụ cơ bản)',
                curriculum: 'Giáo trình Mỹ thuật sáng tạo thiếu nhi theo từng độ tuổi',
                schedule: 'Sáng/Chiều Thứ 7 – Chủ Nhật (09:00–10:30 hoặc 14:00–15:30)',
                image: 'images/hoi-hoa.jpg',
                fallbackImg: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=700&q=80',
                chatTag: 'Năng khiếu - Hội họa'
            },
            'kick-boxing': {
                tabLabel: '🥊 Kickboxing',
                title: 'Bộ Môn Kickboxing Trẻ Em & Thanh Thiếu Niên',
                description: 'Bộ môn vận động cường độ cao giúp rèn sức bền tim mạch, giải phóng năng lượng tích cực, tăng tốc độ phản xạ và sự linh hoạt toàn thân.',
                outcomes: [
                    'Cải thiện thể lực toàn diện, tăng sức bền, sự nhanh nhạy và khả năng giữ thăng bằng.',
                    'Nắm vững kỹ thuật di chuyển, đấm – đá cơ bản an toàn với dụng cụ bảo hộ đạt chuẩn.',
                    'Giúp học sinh năng động, tự tin, giảm thời gian sử dụng thiết bị điện tử.'
                ],
                duration: '3 tháng / khóa (24 buổi – 2 buổi/tuần, huấn luyện theo nhóm nhỏ)',
                curriculum: 'Giáo án thể lực & Kickboxing trẻ em chuẩn an toàn học đường',
                schedule: 'Tối Thứ 2 – Thứ 4 (18:00–19:30) hoặc Chiều Thứ 7 – Chủ Nhật',
                image: 'images/kick-boxing.jpg',
                fallbackImg: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=700&q=80',
                chatTag: 'Năng khiếu - Kickboxing'
            },
            'tin-hoc-ic3': {
                tabLabel: '💻 Tin học IC3',
                title: 'Tin Học Quốc Tế IC3 (Spark & GS6)',
                description: 'Trang bị kỹ năng công nghệ số chuẩn quốc tế Certiport (Hoa Kỳ) dành cho học sinh Lớp 3 – 12, thực hành 100% trên phòng máy cấu hình cao.',
                outcomes: [
                    'Sử dụng thành thạo máy tính, bộ ứng dụng văn phòng Word, Excel, PowerPoint.',
                    'Hiểu biết về an toàn Internet, bảo mật thông tin và kỹ năng công dân số văn minh.',
                    'Ôn luyện sát đề thi thật, tự tin chinh phục chứng chỉ Quốc tế IC3 có giá trị vô thời hạn.'
                ],
                duration: '3 tháng / khóa (24 buổi – 2 buổi/tuần, thực hành 100% trên máy)',
                curriculum: 'Giáo trình IC3 Spark & IC3 GS6 chuẩn Certiport (Hoa Kỳ)',
                schedule: 'Sáng/Chiều Thứ 7 – Chủ Nhật hoặc Tối T3–T5 (18:00–19:30)',
                image: 'images/thuc-hanh-ic3.jpg',
                fallbackImg: 'https://placehold.co/700x500/1A73E8/FFFFFF?text=Tin+Hoc+Quoc+Te+IC3',
                chatTag: 'Năng khiếu - Tin học IC3'
            }
        }
    }
};

function renderProgramCardHTML(data, subTabsHtml = '') {
    return `
        <div class="grid grid-cols-1 lg:grid-cols-12">
          <div class="lg:col-span-7 p-6 sm:p-10 space-y-5">
            ${subTabsHtml}
            <div>
              <span class="inline-block px-3 py-1 rounded-full border text-xs font-bold mb-2 ${data.badgeClass || 'bg-emerald-50 text-[#43A047] border-emerald-200'}">
                ${data.badge || 'Chương trình Năng khiếu Trung Tâm ABC'}
              </span>
              <h3 class="font-display font-extrabold text-2xl sm:text-3xl text-[#78350F]">${data.title}</h3>
              <p class="text-slate-600 text-sm sm:text-base mt-2.5 leading-relaxed">${data.description}</p>
            </div>

            <div class="space-y-2.5">
              <h4 class="font-display font-bold text-sm uppercase tracking-wider text-[#78350F]">Mục tiêu đầu ra cam kết:</h4>
              <ul class="space-y-2">
                ${data.outcomes.map(item => `
                  <li class="flex items-start gap-2.5 text-sm text-slate-700">
                    <i class="fa-solid fa-circle-check text-[#43A047] mt-1 shrink-0"></i>
                    <span>${item}</span>
                  </li>
                `).join('')}
              </ul>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div class="bg-[#FFFBEB] p-4 rounded-2xl border border-amber-200/70">
                <p class="text-xs font-bold text-[#78350F] uppercase"><i class="fa-regular fa-clock text-[#F97316] mr-1"></i> Thời lượng học</p>
                <p class="text-sm font-semibold text-slate-800 mt-1">${data.duration}</p>
              </div>
              <div class="bg-[#FFFBEB] p-4 rounded-2xl border border-amber-200/70">
                <p class="text-xs font-bold text-[#78350F] uppercase"><i class="fa-solid fa-book text-[#1A73E8] mr-1"></i> Giáo trình &amp; Học liệu</p>
                <p class="text-sm font-semibold text-slate-800 mt-1">${data.curriculum}</p>
              </div>
            </div>

            <div class="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
              <div class="text-xs text-slate-500">
${data.schedule ? `<span class="text-xs text-slate-600">${data.schedule}</span>` : ''}

              </div>
              <button type="button" onclick="consultProgramFromTab('${data.chatTag}')" class="shrink-0 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-md shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer">
                <i class="fa-solid fa-comments"></i>
                <span>Đăng ký học lộ trình này</span>
              </button>
            </div>
          </div>

          <div class="lg:col-span-5 bg-amber-50 relative min-h-[280px]">
            <img src="${data.image}" onerror="this.onerror=null;this.src='${data.fallbackImg}';" alt="${data.title}" class="w-full h-full object-cover" />
            <div class="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-amber-100">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-orange-100 text-[#F97316] flex items-center justify-center shrink-0">
                  <i class="fa-solid fa-mobile-screen-button text-lg"></i>
                </div>
                <div>
                  <p class="font-bold text-xs text-[#78350F]">Đồng bộ tiến độ trên App ABC Learning Hub</p>
                  <p class="text-[11px] text-slate-500">Cập nhật điểm danh, bài viết mẫu &amp; nhận xét của giáo viên sau mỗi buổi</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
}

function switchTalentSubTab(subKey) {
    const parentData = programData['nang-khieu-ic3'];
    const container = document.getElementById('program-content-card');
    if (!parentData || !parentData.subPrograms || !parentData.subPrograms[subKey] || !container) return;

    const subData = {
        ...parentData.subPrograms[subKey],
        badge: parentData.badge,
        badgeClass: parentData.badgeClass
    };

    const subTabsHtml = `
        <div class="pb-3 border-b border-amber-100">
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Chọn bộ môn năng khiếu:</p>
          <div class="flex flex-wrap gap-2">
            ${Object.entries(parentData.subPrograms).map(([key, item]) => `
              <button 
                type="button" 
                onclick="switchTalentSubTab('${key}')" 
                class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${key === subKey
            ? 'bg-[#F97316] text-white shadow-sm'
            : 'bg-[#FFFBEB] text-[#78350F] border border-amber-200 hover:bg-amber-100'
        }"
              >
                ${item.tabLabel}
              </button>
            `).join('')}
          </div>
        </div>
      `;

    container.innerHTML = renderProgramCardHTML(subData, subTabsHtml);
}

function switchProgramTab(tabKey) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.className = 'tab-btn px-4 py-3.5 rounded-2xl font-display font-bold text-xs sm:text-sm transition-all bg-white text-slate-700 hover:bg-amber-50 border border-amber-200 flex items-center justify-center gap-2 text-center cursor-pointer';
    });
    const activeBtn = document.getElementById(`tab-btn-${tabKey}`);
    if (activeBtn) {
        activeBtn.className = 'tab-btn px-4 py-3.5 rounded-2xl font-display font-bold text-xs sm:text-sm transition-all bg-[#78350F] text-white shadow-lg shadow-amber-900/20 flex items-center justify-center gap-2 text-center cursor-pointer';
    }

    const data = programData[tabKey];
    const container = document.getElementById('program-content-card');
    if (!data || !container) return;

    container.classList.remove('animate-fade-up');
    void container.offsetWidth;
    container.classList.add('animate-fade-up');

    // Nếu là tab Năng khiếu -> hiển thị thanh chọn 5 bộ môn con
    if (data.subPrograms) {
        switchTalentSubTab(data.defaultSubKey || 'co-vua');
        return;
    }

    container.innerHTML = renderProgramCardHTML(data);
}




// Dữ liệu & hàm xử lý Tin tức & Sự kiện (Kết nối Supabase + Dự phòng bài mẫu)
const newsCategoryMeta = {
    'su-kien': {
        label: 'Sự kiện & Cuộc thi',
        badgeClass: 'bg-orange-100 text-[#EA580C]'
    },
    'khai-giang': {
        label: 'Lịch khai giảng',
        badgeClass: 'bg-blue-100 text-[#1A73E8]'
    },
    'chia-se': {
        label: 'Góc chia sẻ',
        badgeClass: 'bg-emerald-100 text-[#43A047]'
    }
};

const defaultStaticNewsPosts = [
    {
        id: 'news-1',
        category: 'su-kien',
        date: '10/12/2026',
        author: 'Ban Học Thuật ABC',
        title: 'HỘI CHỢ TÀI CHÍNH – TRUNG TÂM ABC',
        summary: '✨ HỘI CHỢ TÀI CHÍNH ABC – TRẢI NGHIỆM KINH DOANH, THẤU HIỂU GIÁ TRỊ ĐỒNG TIỀN, VỮNG BƯỚC TƯƠNG LAI!.',
        content: 'Hội chợ tài chính tại Trung tâm ABC là một sân chơi trải nghiệm đầy thú vị, nơi các em học sinh được hóa thân thành những nhà kinh doanh nhí, tự tay buôn bán, quản lý tài chính và học cách tạo ra giá trị từ chính sức lao động của mình.',
        image: 'images/hoi-cho.jpg',
        fallbackImg: 'https://placehold.co/700x450/78350F/FFFFFF?text=Hoi+Thi+Net+Chu+Net+Nguoi+2026'
    },
    {
        id: 'news-2',
        category: 'khai-giang',
        date: '06/12/2026',
        author: 'Phòng Tuyển Sinh ABC',
        title: 'Lịch khai giảng các lớp Ôn thi Học kỳ I (Toán – Văn – Anh – KHTN) & Tin học IC3',
        summary: 'Mở thêm các lớp tăng cường buổi tối và cuối tuần với sĩ số giới hạn 8–12 học viên/lớp, giúp con hệ thống hóa kiến thức trọng tâm.',
        content: 'Để chuẩn bị tốt nhất cho kỳ kiểm tra cuối Học kỳ I và kỳ thi chứng chỉ Tin học Quốc tế IC3 đầu năm 2027, Trung Tâm ABC thông báo lịch khai giảng các lớp mới:\n\n1. Nhóm lớp Bồi dưỡng Văn hóa (Lớp 1 – 12): Toán, Ngữ Văn, Tiếng Anh, Khoa học Tự nhiên – Lịch học Tối Thứ 2–4 hoặc Thứ 3–5 (18:00 – 19:30).\n2. Lớp Luyện thi chứng chỉ Tin học Quốc tế IC3 Spark & IC3 GS6: Thực hành trực tiếp 100% trên phòng máy cấu hình cao vào Sáng/Chiều Thứ 7 – Chủ Nhật.\n3. Ưu đãi đặc biệt: Giảm ngay 15% học phí khi Ba/Mẹ đăng ký combo từ 2 môn học trở lên.',
        image: 'video/video-vuinhon.mp4',
        fallbackImg: 'https://placehold.co/700x450/1A73E8/FFFFFF?text=Lich+Khai+Giang+Khoa+Moi'
    },
    {
        id: 'news-3',
        category: 'chia-se',
        date: '01/12/2026',
        author: 'Thầy Đống Đức Thắng',
        title: 'Bí quyết chỉnh tư thế ngồi và cách cầm bút 3 ngón chuẩn cho bé chuẩn bị vào Lớp 1',
        summary: 'Hướng dẫn Ba/Mẹ 4 nguyên tắc vàng giúp con cầm bút nhẹ nhàng, không bị mỏi tay và phòng tránh cận thị học đường ngay từ những nét đầu tiên.',
        content: 'Giai đoạn Tiền Tiểu học (4 – 6 tuổi) là thời điểm vàng để hình thành thói quen cầm bút và tư thế ngồi học chuẩn xác cho trẻ. Thầy Đống Đức Thắng chia sẻ 4 lưu ý quan trọng dành cho Ba/Mẹ khi đồng hành cùng con tại nhà:\n\n1. Quy tắc cầm bút 3 ngón: Dùng ngón cái và ngón trỏ giữ hai bên thân bút, ngón giữa đỡ phía dưới; khoảng cách từ đầu ngón tay đến ngòi bút khoảng 2,5 cm.\n2. Tư thế ngồi chuẩn: Lưng thẳng tự nhiên, không tì ngực vào cạnh bàn, hai chân đặt song song chạm sàn.\n3. Khoảng cách mắt tới vở: Duy trì từ 25 – 30 cm, ánh sáng chiếu từ phía trên bên trái xuống.\n4. Luyện từng nhóm nét cơ bản trước khi ghép chữ để cổ tay bé linh hoạt và không bị gồng cứng.',
        image: 'video/ao-thuat.mp4',
        fallbackImg: 'https://placehold.co/700x450/43A047/FFFFFF?text=Bi+Quyet+Cam+But+Chuan'
    },
    {
        id: 'news-4',
        category: 'su-kien',
        date: '15/12/2026',
        author: 'Ban Học Thuật ABC',
        title: 'Trung tâm ABC vinh dự đón tiếp phóng viên nhà đài và báo chí đến thăm',
        summary: 'Trung tâm ABC vinh dự đón tiếp các phóng viên nhà đài và báo chí đến thăm, tìm hiểu môi trường học tập, hoạt động giáo dục và những giá trị lan tỏa đến học sinh.',
        content: 'Trung tâm ABC vô cùng vinh dự khi có dịp được đón tiếp các phóng viên nhà đài và báo chí đến thăm, tìm hiểu về môi trường học tập, các hoạt động giáo dục cũng như những giá trị mà trung tâm đang xây dựng và lan tỏa.\n\nĐây không chỉ là niềm vui và sự tự hào của Trung tâm ABC mà còn là một dấu mốc đáng nhớ đối với toàn thể đội ngũ thầy cô giáo, các em học sinh. Sự quan tâm của các cơ quan truyền thông là nguồn động viên to lớn, tiếp thêm động lực để ABC không ngừng đổi mới, nâng cao chất lượng giảng dạy và mang đến những trải nghiệm học tập tích cực, ý nghĩa cho các em.\n\nTrung tâm ABC luôn tự hào về hành trình gieo mầm tri thức, nuôi dưỡng ước mơ và đồng hành cùng các em học sinh trên con đường trưởng thành.\n\nXin chân thành cảm ơn sự quan tâm, ghé thăm và những tình cảm quý báu mà các phóng viên nhà đài, báo chí đã dành cho Trung tâm ABC.\n\nABC – DẠY THÀNH TÂM, HỌC THÀNH TÀI.',
        image: 'images/dontiepdaitruyenhinh.jpg',
        fallbackImg: 'https://placehold.co/700x450/F97316/FFFFFF?text=Doan+Tiep+Dai+Truyen+Hinh'
    }
];

let newsPosts = [...defaultStaticNewsPosts];
let currentNewsFilter = 'all';

function formatNewsDate(isoString) {
    if (!isoString) return 'Mới cập nhật';
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return 'Mới cập nhật';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
}

function buildNewsMediaHTML(mediaUrl, fallbackImg, title, isModal = false) {
    const url = (mediaUrl || '').trim();
    const safeTitle = (title || 'Tin tức Trung Tâm ABC').replace(/"/g, '&quot;');

    // 1. Hỗ trợ link YouTube
    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (ytMatch) {
        return `<iframe src="https://www.youtube.com/embed/${ytMatch[1]}" title="${safeTitle}" class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    }

    // 2. Hỗ trợ link Google Drive
    const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (driveMatch) {
        return `<iframe src="https://drive.google.com/file/d/${driveMatch[1]}/preview" title="${safeTitle}" class="w-full h-full border-0" allow="autoplay" loading="lazy"></iframe>`;
    }

    // 3. Hỗ trợ video từ Cloudinary hoặc file MP4/WebM/MOV
    if (/\/video\/upload\//i.test(url) || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url)) {
        return `<video src="${url}" controls ${isModal ? 'autoplay' : ''} playsinline preload="metadata" class="w-full h-full object-cover bg-black"></video>`;
    }

    // 4. Mặc định hiển thị hình ảnh (WebP từ Supabase hoặc ảnh nội bộ)
    const imgSrc = url || fallbackImg;
    const hoverClass = isModal ? '' : 'group-hover:scale-105 transition-transform duration-500';
    return `<img src="${imgSrc}" onerror="this.onerror=null;this.src='${fallbackImg}';" alt="${safeTitle}" class="w-full h-full object-cover ${hoverClass}" />`;
}


async function fetchNewsFromSupabase() {
    if (typeof supabaseClient === 'undefined') return;
    try {
        const { data, error } = await supabaseClient
            .from('news_posts')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Lỗi tải tin tức từ Supabase:', error.message);
            return;
        }

        if (Array.isArray(data) && data.length > 0) {
            const dbPosts = data.map(row => ({
                id: 'db-' + row.id,
                category: row.category || 'su-kien',
                date: formatNewsDate(row.created_at),
                author: row.author || 'Ban Học Thuật ABC',
                title: row.title,
                summary: row.summary,
                content: row.content,
                image: row.media_url || '',
                fallbackImg: 'https://placehold.co/700x450/F97316/FFFFFF?text=Tin+Tuc+Trung+Tam+ABC'
            }));

            // Đưa bài viết mới đăng trên Supabase lên đầu danh sách
            newsPosts = [...dbPosts, ...defaultStaticNewsPosts];
            renderNewsCards(currentNewsFilter);
        }
    } catch (err) {
        console.error('Không thể kết nối Supabase:', err);
    }
}
function renderNewsCards(filterKey = 'all') {
    const grid = document.getElementById('news-grid');
    if (!grid) return;

    const filtered = filterKey === 'all'
        ? newsPosts
        : newsPosts.filter(item => item.category === filterKey);

    if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="w-full shrink-0 text-center py-12 bg-[#FFFBEB] rounded-3xl border border-amber-200">
            <p class="text-slate-600 font-medium">Hiện chưa có bài viết nào trong danh mục này.</p>
          </div>
        `;
        grid.scrollLeft = 0;
        return;
    }

    grid.innerHTML = filtered.map(post => {
        const meta = newsCategoryMeta[post.category] || newsCategoryMeta['su-kien'];
        const mediaHtml = buildNewsMediaHTML(post.image, post.fallbackImg, post.title, false);

        return `
<article class="flex-none min-w-0 snap-start w-[85vw] max-w-[360px] sm:w-[340px] lg:w-[360px] bg-white rounded-3xl overflow-hidden border border-amber-200/80 shadow-sm flex flex-col justify-between group">
            <div>
              <div class="relative aspect-[16/10] overflow-hidden bg-amber-50">
                ${mediaHtml}
                <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold shadow-sm pointer-events-none ${meta.badgeClass}">
                  ${meta.label}
                </span>
              </div>
              <div class="p-6 pb-3">
                <div class="flex items-center gap-3 text-xs text-slate-500 font-medium mb-2.5">
                  <span><i class="fa-regular fa-calendar text-[#F97316] mr-1"></i> ${post.date}</span>
                  <span>•</span>
                  <span><i class="fa-regular fa-user text-[#78350F] mr-1"></i> ${post.author}</span>
                </div>
                <h3 class="font-display font-extrabold text-lg text-[#451A03] group-hover:text-[#EA580C] transition-colors line-clamp-2 leading-snug">
                  ${post.title}
                </h3>
                <p class="text-sm text-slate-600 mt-2.5 line-clamp-3 leading-relaxed">
                  ${post.summary}
                </p>
              </div>
            </div>

            <div class="px-6 pb-6 pt-3 mt-2 border-t border-slate-100 flex items-center justify-between">
              <button type="button" onclick="openNewsDetail('${post.id}')" class="inline-flex items-center gap-1.5 text-sm font-bold text-[#EA580C] hover:text-[#78350F] transition-colors cursor-pointer">
                <span>Xem chi tiết</span>
                <i class="fa-solid fa-arrow-right text-xs"></i>
              </button>
              <a href="#dang-ky-form" class="text-xs font-semibold text-slate-500 hover:text-[#F97316] transition-colors">
                Đăng ký tham gia
              </a>
            </div>
          </article>
        `;
    }).join('');
}

function filterNews(filterKey) {
    currentNewsFilter = filterKey;
    document.querySelectorAll('.news-filter-btn').forEach(btn => {
        btn.className = 'news-filter-btn px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-[#FFFBEB] text-[#78350F] hover:bg-amber-100 border border-amber-200 transition-all cursor-pointer';
    });
    const activeBtn = document.getElementById(`news-filter-${filterKey}`);
    if (activeBtn) {
        activeBtn.className = 'news-filter-btn px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-[#F97316] text-white shadow-sm transition-all cursor-pointer';
    }
    renderNewsCards(filterKey);
}

function openNewsDetail(postId) {
    const post = newsPosts.find(item => item.id === postId);
    if (!post) return;

    const meta = newsCategoryMeta[post.category] || newsCategoryMeta['su-kien'];
    const modal = document.getElementById('news-detail-modal');
    const body = document.getElementById('news-detail-body');
    if (!modal || !body) return;

    const paragraphs = post.content.split('\n').filter(p => p.trim() !== '').map(p =>
        `<p class="text-sm sm:text-base text-slate-700 leading-relaxed">${p}</p>`
    ).join('');

    body.innerHTML = `
        <div class="aspect-[16/9] w-full overflow-hidden bg-amber-50">
          ${buildNewsMediaHTML(post.image, post.fallbackImg, post.title, true)}
        </div>
        <div class="p-6 sm:p-8 space-y-4">
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="px-3 py-1 rounded-full text-xs font-extrabold ${meta.badgeClass}">${meta.label}</span>
            <span class="text-xs text-slate-500 font-medium"><i class="fa-regular fa-calendar text-[#F97316] mr-1"></i> ${post.date}</span>
            <span class="text-xs text-slate-500 font-medium">• ${post.author}</span>
          </div>
          <h3 class="font-display font-extrabold text-xl sm:text-2xl text-[#451A03] leading-snug">${post.title}</h3>
          <div class="space-y-3 pt-2 border-t border-slate-100">
            ${paragraphs}
          </div>
          <div class="pt-4 mt-4 border-t border-amber-100 flex flex-wrap items-center justify-between gap-3">
            <a href="https://zalo.me/0903932858" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 bg-[#0068FF] hover:bg-[#0054CC] text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition">
              <span class="w-4 h-4 rounded-full bg-white text-[#0068FF] text-[9px] font-extrabold flex items-center justify-center">Z</span>
              <span>Hỏi thêm qua Zalo Trung Tâm</span>
            </a>
            <a href="#dang-ky-form" onclick="closeNewsDetailModal()" class="inline-flex items-center gap-2 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow transition">
              <span>Đăng ký học ngay</span>
              <i class="fa-solid fa-arrow-right text-xs"></i>
            </a>
          </div>
        </div>
      `;

    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closeNewsDetailModal() {
    const modal = document.getElementById('news-detail-modal');
    if (modal) {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
    }
}

function openNewPostModal() {
    const modal = document.getElementById('new-post-modal');
    if (modal) {
        modal.classList.remove("hidden");
        modal.classList.add("flex");
    }
}

function closeNewPostModal() {
    const modal = document.getElementById('new-post-modal');
    if (modal) {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
    }
}


// Bộ dữ liệu 10 câu hỏi - đáp chuẩn cho Chatbox Tư Vấn Phụ Huynh
const faqKnowledgeBase = [
    {
        id: 'faq_1',
        shortLabel: '1. Các môn đào tạo tại ABC?',
        question: 'Trung tâm ABC hiện đào tạo những môn học nào?',
        answer: 'Dạ <strong>Trung Tâm ABC</strong> đào tạo 3 nhóm chương trình chính ạ:<br>1. <strong>Luyện chữ đẹp &amp; Tiền Tiểu học</strong> (rèn nét thanh đậm, chỉnh tư thế ngồi).<br>2. <strong>Bồi dưỡng văn hóa Lớp 1 – 12</strong> (Toán, Ngữ Văn, Tiếng Anh, Khoa học Tự nhiên).<br>3. <strong>Năng khiếu &amp; Chứng chỉ quốc tế</strong> (Tin học quốc tế IC3, Cờ vua, Võ thuật).',
        keywords: ['môn học', 'đào tạo', 'chương trình', 'có dạy', 'những môn']
    },
    {
        id: 'faq_2',
        shortLabel: '2. Mức học phí tham khảo?',
        question: 'Mức học phí tại trung tâm được tính như thế nào?',
        answer: 'Dạ học phí tại ABC dao động từ <strong>650.000đ – 1.450.000đ/tháng</strong> tùy theo cấp học (Tiểu học, THCS, THPT) và số buổi đăng ký/tuần. Ba/Mẹ đăng ký combo từ 2 môn trở lên (VD: Luyện chữ + Toán/Anh hoặc Văn hóa + Năng khiếu) sẽ được <strong>ưu đãi giảm 15% học phí</strong> ạ!',
        keywords: ['học phí', 'bao nhiêu tiền', 'giá', 'chi phí', 'ưu đãi', 'giảm giá']
    },
    {
        id: 'faq_3',
        shortLabel: '3. Kiểm tra năng lực đầu vào?',
        question: 'Bé có được kiểm tra năng lực trước khi xếp lớp không?',
        answer: 'Dạ có ạ! Trung tâm <strong>miễn phí 100%</strong> buổi kiểm tra năng lực đầu vào (đánh giá nét chữ/tư thế ngồi hoặc kiến thức Toán – Văn – Anh – Tin học) để thầy cô xếp đúng lớp phù hợp với trình độ hiện tại của bé trước khi Ba/Mẹ đăng ký học ạ.',
        keywords: ['kiểm tra', 'test', 'đầu vào', 'miễn phí', 'xếp lớp', 'năng lực']
    },
    {
        id: 'faq_4',
        shortLabel: '4. Lịch học & Lớp cuối tuần?',
        question: 'Lịch học các lớp như thế nào, có lớp cuối tuần không?',
        answer: 'Dạ trung tâm có lịch học rất linh hoạt ạ: các ca tối từ <strong>Thứ 2 – Thứ 6 (17h30 – 19h00 hoặc 19h00 – 20h30)</strong> và các lớp <strong>Sáng / Chiều Thứ 7 &amp; Chủ Nhật</strong>, đặc biệt thuận tiện cho các lớp Luyện chữ đẹp, Tin học IC3, Cờ vua và Võ thuật.',
        keywords: ['lịch học', 'cuối tuần', 'thứ 7', 'chủ nhật', 'giờ học', 'ca học', 'khai giảng']
    },
    {
        id: 'faq_5',
        shortLabel: '5. Sĩ số lớp & Kèm học sinh yếu?',
        question: 'Sĩ số mỗi lớp bao nhiêu học viên? Con học yếu có theo kịp không?',
        answer: 'Dạ các lớp Luyện chữ đẹp và Bồi dưỡng văn hóa tại ABC giới hạn sĩ số từ <strong>8 – 12 học viên/lớp</strong>. Thầy cô chia nhóm theo năng lực thực tế để kèm sát từng em, giúp học sinh mất gốc lấy lại kiến thức nền tảng và học sinh khá giỏi nâng cao tư duy.',
        keywords: ['sĩ số', 'bao nhiêu bé', 'học yếu', 'mất gốc', 'kèm', 'theo kịp']
    },
    {
        id: 'faq_6',
        shortLabel: '6. Luyện chữ đẹp bao lâu hiệu quả?',
        question: 'Khóa Luyện chữ đẹp bao lâu thì thấy hiệu quả?',
        answer: 'Dạ thông thường sau <strong>1 lộ trình 3 tháng (24 buổi)</strong>, bé sẽ chỉnh được cách cầm bút đúng 3 ngón, ngồi thẳng lưng, viết đúng độ cao ô ly, nét chữ đều đẹp và trình bày vở sạch sẽ hơn rõ rệt ạ.',
        keywords: ['luyện chữ', 'chữ đẹp', 'bao lâu', 'tiền tiểu học', 'cầm bút', 'thanh đậm']
    },
    {
        id: 'faq_7',
        shortLabel: '7. Chứng chỉ Tin học Quốc tế IC3?',
        question: 'Chứng chỉ Tin học quốc tế IC3 dành cho lứa tuổi nào?',
        answer: 'Dạ chương trình Tin học quốc tế <strong>IC3 Spark</strong> dành cho học sinh Tiểu học (Lớp 3–5) và <strong>IC3 GS6</strong> dành cho học sinh THCS – THPT (Lớp 6–12). Chứng chỉ do tổ chức Certiport (Hoa Kỳ) cấp, có giá trị vô thời hạn và được nhiều trường ưu tiên cộng điểm/xét tuyển.',
        keywords: ['ic3', 'tin học', 'máy tính', 'quốc tế', 'chứng chỉ', 'certiport']
    },
    {
        id: 'faq_8',
        shortLabel: '8. Lớp Võ thuật & Cờ vua nhập môn?',
        question: 'Lớp Võ thuật và Cờ vua có yêu cầu bé phải biết trước không?',
        answer: 'Dạ không cần ạ! Các lớp Võ thuật và Cờ vua đều chia thành lớp <strong>Cơ bản (Nhập môn)</strong> và <strong>Nâng cao</strong>. Các bé mới bắt đầu sẽ được huấn luyện viên hướng dẫn từ những kỹ thuật nền tảng nhất trong môi trường an toàn, vui tươi.',
        keywords: ['võ', 'cờ vua', 'năng khiếu', 'biết trước', 'nhập môn']
    },
    {
        id: 'faq_9',
        shortLabel: '9. Địa chỉ cơ sở Trung tâm ABC?',
        question: 'Địa chỉ các cơ sở của Trung tâm ABC ở đâu?',
        answer: 'Dạ cơ sở chính của Trung tâm ABC tọa lạc tại <strong>54 Đ. Liên Khu 5-6, Bình Hưng Hòa B, Quận Bình Tân, TP.HCM</strong>. Cơ sở có khu vực gửi xe rộng rãi và sảnh chờ thoáng mát cho Ba/Mẹ trong lúc đợi bé tan học ạ.',
        keywords: ['địa chỉ', 'ở đâu', 'cơ sở', 'bình tân', 'liên khu', 'chỗ nào']
    },
    {
        id: 'faq_10',
        shortLabel: '10. Theo dõi con qua App ABC?',
        question: 'Phụ huynh theo dõi tình hình học tập của con bằng cách nào?',
        answer: 'Dạ sau mỗi buổi học, giáo viên sẽ cập nhật điểm danh, nhận xét bài làm và hình ảnh bài viết/kết quả luyện tập của bé trực tiếp lên ứng dụng <strong>ABC Learning Hub</strong> (có sẵn trên Google Play và App Store) để Ba/Mẹ theo dõi mọi lúc mọi nơi ạ.',
        keywords: ['theo dõi', 'app', 'ứng dụng', 'điện thoại', 'điểm danh', 'nhận xét']
    }
];

let isChatOpen = false;

function openChatbox() {
    isChatOpen = true;
    const chatWindow = document.getElementById('chat-window');
    const chatUnreadDot = document.getElementById('chat-unread-dot');
    const chatToggleIcon = document.getElementById('chat-toggle-icon');

    if (chatWindow) {
        chatWindow.classList.remove('hidden');
        chatWindow.classList.add('flex');
    }
    if (chatUnreadDot) chatUnreadDot.classList.add('hidden');
    if (chatToggleIcon) chatToggleIcon.className = 'fa-solid fa-chevron-down';
    scrollToBottomChat();
}

function toggleChatbox() {
    isChatOpen = !isChatOpen;
    if (isChatOpen) {
        openChatbox();
    } else {
        const chatWindow = document.getElementById('chat-window');
        const chatToggleIcon = document.getElementById('chat-toggle-icon');
        if (chatWindow) {
            chatWindow.classList.add('hidden');
            chatWindow.classList.remove('flex');
        }
        if (chatToggleIcon) chatToggleIcon.className = 'fa-solid fa-comment-dots';
    }
}

function scrollToBottomChat() {
    setTimeout(() => {
        const chatMessages = document.getElementById('chat-messages');
        if (chatMessages) {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }, 60);
}

function appendBotMessage(htmlContent, quickReplies = []) {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'flex items-start gap-2.5 animate-fade-up';
    wrapper.innerHTML = `
        <img src="images/vodinhminh.jpg" 
             onerror="this.onerror=null;this.src='https://placehold.co/80x80/F97316/FFFFFF?text=Minh';" 
             alt="Thầy Minh" class="w-7 h-7 rounded-full object-cover mt-1 shrink-0 border border-orange-300" />
        <div class="space-y-2 max-w-[86%]">
          <div class="bg-white border border-amber-200 text-slate-800 px-3.5 py-2.5 rounded-2xl rounded-tl-sm shadow-sm text-[13px] leading-relaxed">
            ${htmlContent}
          </div>
          ${quickReplies.length > 0 ? `
            <div class="flex flex-wrap gap-1.5 pt-0.5">
              ${quickReplies.map(btn => `
                <button type="button" onclick="handleChatAction('${btn.action}', '${btn.label.replace(/'/g, "\\'")}')" 
                        class="text-[11px] font-semibold bg-white hover:bg-[#78350F] text-[#78350F] hover:text-white border border-amber-300 px-2.5 py-1.5 rounded-full transition-colors text-left shadow-xs cursor-pointer">
                  ${btn.label}
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `;
    chatMessages.appendChild(wrapper);
    scrollToBottomChat();
}

function appendUserMessage(text) {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'flex justify-end animate-fade-up';
    wrapper.innerHTML = `
        <div class="bg-[#78350F] text-white px-3.5 py-2.5 rounded-2xl rounded-tr-sm shadow-sm text-[13px] max-w-[82%] leading-relaxed">
          ${text}
        </div>
      `;
    chatMessages.appendChild(wrapper);
    scrollToBottomChat();
}

function appendInlineLeadForm(contextNote) {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;

    const formId = 'chat-inline-form-' + Date.now();
    const wrapper = document.createElement('div');
    wrapper.className = 'flex items-start gap-2.5 animate-fade-up';
    wrapper.innerHTML = `
        <div class="w-7 shrink-0"></div>
        <div class="bg-white border-2 border-orange-200 rounded-2xl p-3.5 shadow-md w-[86%] space-y-2.5">
          <p class="text-xs font-bold text-[#78350F] flex items-center gap-1.5">
            <i class="fa-solid fa-clipboard-check text-[#F97316]"></i>
            <span>Đăng ký học (${contextNote})</span>
          </p>
          <form id="${formId}" class="space-y-2">
            <input type="text" name="parentName" required placeholder="Tên Ba/Mẹ (VD: Chị Lan)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#F97316]" />
            <input type="tel" name="parentPhone" required placeholder="Số điện thoại / Zalo *" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#F97316]" />
            <button type="submit" class="w-full bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs py-2.5 rounded-xl shadow transition-colors cursor-pointer">
              Gửi thông tin cho Thầy Minh
            </button>
          </form>
          <a href="https://zalo.me/0903932858" target="_blank" rel="noopener noreferrer" class="flex items-center justify-center gap-1.5 w-full bg-blue-50 hover:bg-blue-100 text-[#0068FF] font-bold text-[11px] py-2 rounded-xl border border-blue-200 transition-colors">
            <span class="w-4 h-4 rounded-full bg-[#0068FF] text-white text-[9px] font-extrabold flex items-center justify-center">Z</span>
            <span>Hoặc nhắn trực tiếp Zalo Trung Tâm</span>
          </a>
        </div>
      `;
    chatMessages.appendChild(wrapper);
    scrollToBottomChat();

    const formEl = document.getElementById(formId);
    if (formEl) {
        formEl.addEventListener('submit', function (e) {
            e.preventDefault();
            e.stopImmediatePropagation();

            const name = this.parentName.value.trim();
            const rawPhone = this.parentPhone.value.trim();

            // Chuẩn hóa & kiểm tra SĐT Việt Nam (đủ 10 số bắt đầu bằng 03, 05, 07, 08, 09)
            let cleanedPhone = rawPhone.replace(/[\s.-]/g, '');
            if (cleanedPhone.startsWith('+84')) {
                cleanedPhone = '0' + cleanedPhone.slice(3);
            } else if (cleanedPhone.startsWith('84') && cleanedPhone.length === 11) {
                cleanedPhone = '0' + cleanedPhone.slice(2);
            }
            // Tự động bù số 0 nếu phụ huynh quên gõ số 0 đầu (nhập 9 số)
            if (/^[35789]\d{8}$/.test(cleanedPhone)) {
                cleanedPhone = '0' + cleanedPhone;
            }

            // Nếu sai định dạng hoặc chưa đủ 10 số -> báo lỗi ngay trong form, không cho xác nhận
            if (!/^0[35789]\d{8}$/.test(cleanedPhone)) {
                let errEl = this.querySelector('.chat-phone-error');
                if (!errEl) {
                    errEl = document.createElement('p');
                    errEl.className = 'chat-phone-error text-[11px] font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-2 py-1 mt-1';
                    this.appendChild(errEl);
                }
                errEl.textContent = `⚠️ SĐT "${rawPhone}" chưa hợp lệ! Vui lòng nhập đủ 10 chữ số (ví dụ: 0901234567).`;
                this.parentPhone.classList.add('border-red-500', 'ring-1', 'ring-red-500');
                this.parentPhone.focus();
                scrollToBottomChat();
                return;
            }

            // Gửi dữ liệu lên Google Sheets ngay khi SĐT hợp lệ
            if (typeof sendToGoogleSheets === 'function') {
                sendToGoogleSheets({
                    parentName: name || 'Phụ huynh qua Chatbox',
                    parentPhone: cleanedPhone,
                    program: 'Đăng ký tư vấn qua Chatbox',
                    source: 'Chatbox Thầy Minh'
                });
            }

            if (this.parentElement) {
                this.parentElement.innerHTML = `
              <div class="text-emerald-800 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-xs space-y-1">
                <p class="font-bold"><i class="fa-solid fa-circle-check text-[#43A047] mr-1"></i> Đã xác nhận đăng ký học!</p>
                <p>Phụ huynh: <strong>${name}</strong> – SĐT: <strong>${cleanedPhone}</strong></p>
                <p class="text-[11px] text-emerald-700">Thầy Minh đã nhận được thông tin và sẽ nhắn Zalo gửi chi tiết lịch học &amp; ưu đãi cho Ba/Mẹ trong 5 phút ạ!</p>
              </div>
            `;
            }
            scrollToBottomChat();
        });
    }
}


function initChat() {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;
    chatMessages.innerHTML = '';
    appendBotMessage(
        'Chào Ba/Mẹ! Thầy là <strong>Thầy Minh</strong> phụ trách tư vấn tuyển sinh tại <strong>Trung Tâm Luyện Chữ Đẹp &amp; Bồi Dưỡng Văn Hóa ABC</strong>. Ba/Mẹ đang quan tâm chương trình nào cho bé hôm nay ạ?',
        [
            { action: 'faq_1', label: 'Các môn đào tạo tại ABC' },
            { action: 'faq_2', label: 'Hỏi học phí & Ưu đãi 15%' },
            { action: 'faq_3', label: 'Kiểm tra năng lực đầu vào' },
            { action: 'show_all_10', label: 'Xem 10 câu hỏi thường gặp' }
        ]
    );
}

function resetChat() {
    initChat();
}

function showAllFaqMenu() {
    openChatbox();
    appendBotMessage(
        'Dưới đây là <strong>10 câu hỏi Ba/Mẹ quan tâm nhất</strong> tại Trung Tâm ABC, Ba/Mẹ bấm chọn để xem giải đáp ngay nhé:',
        faqKnowledgeBase.map(item => ({
            action: item.id,
            label: item.shortLabel
        }))
    );
}

function handleChatAction(action, label) {
    appendUserMessage(label);

    setTimeout(() => {
        if (action === 'show_all_10') {
            showAllFaqMenu();
            return;
        }

        if (action === 'open_lead_form') {
            appendBotMessage('Ba/Mẹ để lại Tên và Số điện thoại/Zalo bên dưới để Thầy Minh gửi bảng học phí ưu đãi và xếp lịch học phù hợp cho bé nhé!');
            appendInlineLeadForm('Đăng ký học');
            return;
        }

        const matchedFaq = faqKnowledgeBase.find(item => item.id === action);
        if (matchedFaq) {
            appendBotMessage(
                `${matchedFaq.answer}<br><br><span class="text-xs text-slate-500">Ba/Mẹ có thể để lại SĐT/Zalo bên dưới hoặc nhắn trực tiếp Zalo trung tâm để được tư vấn nhanh ạ!</span>`,
                [
                    { action: 'open_lead_form', label: 'Đăng ký học ngay' },
                    { action: 'show_all_10', label: 'Xem 10 câu hỏi thường gặp' }
                ]
            );
            if (action === 'faq_2' || action === 'faq_3') {
                appendInlineLeadForm(matchedFaq.shortLabel);
            }
        }
    }, 280);
}

function consultProgramFromTab(programLabel) {
    openChatbox();
    appendUserMessage(`Tôi muốn đăng ký học lộ trình ${programLabel}`);
    setTimeout(() => {
        appendBotMessage(
            `Dạ vâng ạ! Chương trình <strong>${programLabel}</strong> tại <strong>Trung Tâm ABC</strong> đang tuyển sinh khóa mới với sĩ số nhỏ 8–12 học viên/lớp. Ba/Mẹ để lại thông tin bên dưới để Thầy Minh gửi lịch học chi tiết và ưu đãi học phí nhé!`
        );
        appendInlineLeadForm(programLabel);
    }, 300);
}

// Khởi tạo toàn bộ sự kiện DOM an toàn (kiểm tra null trước khi gắn addEventListener)
document.addEventListener('DOMContentLoaded', function () {
    // 1. Mobile Navigation Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (mobileMenu) mobileMenu.classList.add('hidden');
        });
    });

    // 2. Khởi tạo Tab chương trình đào tạo & danh sách Tin tức
    switchProgramTab('luyen-chu');
    renderNewsCards('all');
    fetchNewsFromSupabase();

    // 3. Gắn link tải App vào Modal
    const chPlayLink = document.getElementById("link-chplay-modal");
    const appStoreLink = document.getElementById("link-appstore-modal");
    if (chPlayLink) chPlayLink.href = CH_PLAY_URL;
    if (appStoreLink) appStoreLink.href = APP_STORE_URL;

    // 4. Form Đăng bài Tin tức & Sự kiện mới
    const newPostForm = document.getElementById('new-post-form');
    if (newPostForm) {
        newPostForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const titleEl = document.getElementById('post-title');
            const categoryEl = document.getElementById('post-category');
            const dateEl = document.getElementById('post-date');
            const imageEl = document.getElementById('post-image');
            const summaryEl = document.getElementById('post-summary');
            const contentEl = document.getElementById('post-content');

            const title = titleEl ? titleEl.value.trim() : '';
            const category = categoryEl ? categoryEl.value : 'su-kien';
            const date = (dateEl && dateEl.value.trim()) ? dateEl.value.trim() : '14/12/2026';
            const customImage = imageEl ? imageEl.value.trim() : '';
            const summary = summaryEl ? summaryEl.value.trim() : '';
            const content = contentEl ? contentEl.value.trim() : '';

            const defaultImages = {
                'su-kien': 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=80',
                'khai-giang': 'https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=800&q=80',
                'chia-se': 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80'
            };

            const newPost = {
                id: 'news-' + Date.now(),
                category: category,
                date: date,
                author: 'Ban Truyền Thông ABC',
                title: title,
                summary: summary,
                content: content,
                image: customImage || defaultImages[category],
                fallbackImg: 'https://placehold.co/700x450/F97316/FFFFFF?text=Tin+Tuc+Trung+Tam+ABC'
            };

            newsPosts.unshift(newPost);
            filterNews('all');
            this.reset();
            if (dateEl) dateEl.value = '14/12/2026';
            closeNewPostModal();
        });
    }

    // 5. Form Đăng ký học chính trên trang
    const leadForm = document.getElementById('lead-form');
    if (leadForm) {
        leadForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const successBox = document.getElementById('lead-form-success');
            if (successBox) successBox.classList.remove('hidden');
            this.reset();
        });
    }

    // 6. Form Chatbox Tư Vấn Phụ Huynh
    const chatInputForm = document.getElementById('chat-input-form');
    const chatTextInput = document.getElementById('chat-text-input');
    if (chatInputForm && chatTextInput) {
        chatInputForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const text = chatTextInput.value.trim();
            if (!text) return;

            appendUserMessage(text);
            chatTextInput.value = '';

            setTimeout(() => {
                const phoneRegex = /(0|\+84)[0-9\s.-]{8,12}/;
                if (phoneRegex.test(text)) {
                    appendBotMessage(
                        `Cảm ơn Ba/Mẹ đã để lại thông tin (<strong>${text}</strong>)! Thầy Minh đã ghi nhận và sẽ kết bạn Zalo tư vấn chi tiết lộ trình &amp; lịch học cho bé ngay bây giờ ạ.`
                    );
                    return;
                }

                const lowerText = text.toLowerCase();
                const foundFaq = faqKnowledgeBase.find(faq =>
                    faq.keywords.some(kw => lowerText.includes(kw))
                );

                if (foundFaq) {
                    appendBotMessage(
                        `${foundFaq.answer}`,
                        [
                            { action: 'open_lead_form', label: 'Đăng ký học ngay' },
                            { action: 'show_all_10', label: 'Xem 10 câu hỏi thường gặp' }
                        ]
                    );
                } else {
                    appendBotMessage(
                        'Dạ Thầy đã nhận được câu hỏi của Ba/Mẹ! Để tư vấn chính xác nhất cho bé, Ba/Mẹ có thể chọn nhanh trong danh sách <strong>10 câu hỏi thường gặp</strong> bên dưới hoặc để lại <strong>Số điện thoại/Zalo</strong> để Thầy Minh hỗ trợ trực tiếp nhé:',
                        [
                            { action: 'show_all_10', label: 'Xem 10 câu hỏi thường gặp' },
                            { action: 'open_lead_form', label: 'Đăng ký học ngay' }
                        ]
                    );
                }
            }, 320);
        });
    }

    // 7. Đóng các Modal khi bấm ra vùng nền tối bên ngoài
    ['app-choice-modal', 'news-detail-modal', 'new-post-modal'].forEach(modalId => {
        const modalEl = document.getElementById(modalId);
        if (modalEl) {
            modalEl.addEventListener('click', function (e) {
                if (e.target === modalEl) {
                    modalEl.classList.add('hidden');
                    modalEl.classList.remove('flex');
                }
            });
        }
    });

    // 8. Khởi chạy Chatbox
    initChat();
});
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbytKX5aUU9Iz8i-A7jVClnaFrERoxNeQrHO8xXAjm9Ai3V1qTyfL7NuvK28ZYEgxm2cmw/exec";

// Chuẩn hóa & kiểm tra SĐT Việt Nam: đủ 10 số bắt đầu bằng 03, 05, 07, 08, 09
function validateAndFormatVNPhone(rawPhone) {
    if (!rawPhone) return null;
    let cleaned = rawPhone.replace(/[\s.-]/g, "");

    if (cleaned.startsWith("+84")) {
        cleaned = "0" + cleaned.slice(3);
    } else if (cleaned.startsWith("84") && cleaned.length === 11) {
        cleaned = "0" + cleaned.slice(2);
    }

    // Tự động bù số 0 nếu phụ huynh nhập đúng 9 chữ số (ví dụ: 901234567 -> 0901234567)
    if (/^[35789]\d{8}$/.test(cleaned)) {
        cleaned = "0" + cleaned;
    }

    if (/^0[35789]\d{8}$/.test(cleaned)) {
        return cleaned;
    }

    return null;
}

function sendToGoogleSheets(payload) {
    console.log("Đang gửi dữ liệu lên Google Sheets:", payload);
    fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(payload)
    }).catch(err => console.error("Lỗi gửi dữ liệu:", err));
}

// Hiển thị tin nhắn cảnh báo màu đỏ trực tiếp trong khung chat của Thầy Minh
function showChatboxWarning(chatInput, rawNumber) {
    const chatContainer = chatInput.closest(".fixed, [class*='rounded-3xl'], [class*='shadow-2xl']") || chatInput.parentElement.parentElement;
    // Tìm vùng danh sách tin nhắn bên trong chatbox
    const messageList = Array.from(chatContainer.querySelectorAll("div")).find(
        div => div.scrollHeight > div.clientHeight || div.className.includes("overflow-y-auto")
    );

    if (messageList) {
        const warnBubble = document.createElement("div");
        warnBubble.className = "flex items-start gap-2.5 animate-fade-in my-2";
        warnBubble.innerHTML = `
        <div class="w-7 h-7 rounded-full bg-red-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">!</div>
        <div class="bg-red-50 border border-red-300 text-red-800 rounded-2xl rounded-tl-none px-3.5 py-2.5 text-xs sm:text-sm shadow-sm max-w-[85%]">
          <p class="font-bold text-red-700 mb-1">⚠️ Số điện thoại "${rawNumber}" chưa hợp lệ!</p>
          <p>Ba/Mẹ vui lòng nhập đúng <strong>10 chữ số</strong> (bắt đầu bằng 03, 05, 07, 08 hoặc 09, ví dụ: <strong>0901234567</strong>) để Thầy Minh gửi ưu đãi qua Zalo nhé!</p>
        </div>
      `;
        messageList.appendChild(warnBubble);
        messageList.scrollTop = messageList.scrollHeight;
    } else {
        alert(`Số điện thoại "${rawNumber}" chưa hợp lệ! Ba/Mẹ vui lòng nhập đủ 10 chữ số (ví dụ: 0901234567).`);
    }

    // Nháy viền đỏ ô nhập liệu để báo hiệu
    chatInput.style.border = "2px solid #EF4444";
    setTimeout(() => { chatInput.style.border = ""; }, 2500);
    chatInput.focus();
}

// Chặn và kiểm tra mọi dãy số (từ 3 chữ số trở lên) trong Chatbox trước khi gửi
function interceptChatboxInput(e) {
    const chatInput = document.querySelector("input[placeholder*='SĐT'], input[placeholder*='câu hỏi']");
    if (!chatInput) return true;

    const msg = chatInput.value.trim();
    if (!msg) return true;

    // Bắt mọi dãy số từ 3 chữ số trở lên (ví dụ: 90000, 09123, 6778899999...)
    // Loại trừ các cụm từ hỏi lớp học như "lớp 1", "lớp 12", "10 câu hỏi"
    const cleanedMsgForCheck = msg.replace(/lớp\s*\d{1,2}/gi, "").replace(/10\s*câu/gi, "");
    const numberSequence = cleanedMsgForCheck.match(/[0-9+][0-9\s.-]{2,}/);

    if (numberSequence) {
        const rawNum = numberSequence[0].trim();
        const validPhone = validateAndFormatVNPhone(rawNum);

        if (!validPhone) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            showChatboxWarning(chatInput, rawNum);
            chatInput.value = "";
            return false;
        }

        // Nếu hợp lệ (hoặc vừa tự bù số 0), chuẩn hóa đủ 10 số trước khi chatbox xử lý
        chatInput.value = msg.replace(rawNum, validPhone);
    }
    return true;
}

// Chặn sự kiện Enter và Click nút gửi ở pha Capture (chạy trước code gốc của chatbox)
document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && document.activeElement && document.activeElement.matches("input[placeholder*='SĐT'], input[placeholder*='câu hỏi']")) {
        interceptChatboxInput(e);
    }
}, true);

document.addEventListener("click", function (e) {
    const btn = e.target.closest("button");
    if (!btn) return;
    const chatInput = document.querySelector("input[placeholder*='SĐT'], input[placeholder*='câu hỏi']");
    if (chatInput && chatInput.parentElement && chatInput.parentElement.contains(btn)) {
        interceptChatboxInput(e);
    }
}, true);

document.addEventListener("DOMContentLoaded", function () {
    // 1. Kiểm tra & gửi dữ liệu từ Form Đăng Ký Website
    document.querySelectorAll("form").forEach(function (formEl) {
        formEl.addEventListener("submit", function (e) {
            const inputs = Array.from(formEl.querySelectorAll("input, select, textarea"))
                .filter(el => el.type !== "hidden" && el.type !== "submit");

            if (inputs.some(el => (el.placeholder || "").includes("SĐT") || (el.placeholder || "").includes("câu hỏi"))) {
                return;
            }

            const parentName = inputs[0] ? inputs[0].value.trim() : "";
            const rawPhone = inputs[1] ? inputs[1].value.trim() : "";
            const program = inputs.slice(2).map(el => el.value.trim()).filter(Boolean).join(" - ") || "Đăng ký tư vấn";

            const validPhone = validateAndFormatVNPhone(rawPhone);

            if (!validPhone) {
                e.preventDefault();
                e.stopImmediatePropagation();
                alert(`Số điện thoại "${rawPhone}" chưa hợp lệ! Ba/Mẹ vui lòng nhập đúng 10 chữ số (bắt đầu bằng 03, 05, 07, 08 hoặc 09, ví dụ: 0901234567) để Thầy Minh liên hệ Zalo nhé!`);
                if (inputs[1]) inputs[1].focus();
                return false;
            }

            if (inputs[1]) inputs[1].value = validPhone;

            sendToGoogleSheets({
                parentName: parentName,
                parentPhone: validPhone,
                program: program,
                source: "Form Đăng Ký Website"
            });
        }, true);
    });
});
// Danh sách dữ liệu Đội ngũ Giáo viên Trung Tâm ABC
const teachersList = [
    {
        id: 'gv-leader',
        category: 'chu-dep',
        subjectLabel: 'Giám Đốc Điều Hành Trung Tâm ABC',
        badge: '22+ Năm Kinh Nghiệm',
        badgeClass: 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white',
        themeColor: 'text-[#F97316]',
        boxBg: 'bg-[#FFFBEB] border-amber-100 text-amber-950',
        icon: 'fa-solid fa-crown text-[#F97316]',
        name: 'Thầy Võ Đình Minh',
        degree: 'Giám đốc điều hành Trung tâm Giáo dục Kỹ năng ABC • Hơn 22 năm cống hiến giáo dục',
        summary: 'Hơn 22 năm gắn bó và cống hiến cho sự nghiệp giáo dục. Giám đốc điều hành Trung tâm Giáo dục Kỹ năng ABC – Dạy thành tâm, học thành tài.',
        bio: `THẦY VÕ ĐÌNH MINH – NGƯỜI DẪN ĐƯỜNG TẬN TÂM TRÊN HÀNH TRÌNH GIÁO DỤC

        Với hơn 22 năm gắn bó và cống hiến cho sự nghiệp giáo dục, thầy Võ Đình Minh – Giám đốc điều hành Trung tâm Giáo dục Kỹ năng ABC không chỉ là người quản lý, điều hành mà còn là người luôn dành trọn tâm huyết cho sự nghiệp trồng người.

        Trải qua hơn hai thập kỷ làm giáo dục, thầy thấu hiểu rằng mỗi đứa trẻ là một thế giới riêng, mang trong mình những tiềm năng, cá tính và khả năng phát triển khác nhau. Giáo dục không đơn thuần là truyền đạt kiến thức, mà còn là hành trình khơi dậy niềm đam mê học tập, nuôi dưỡng nhân cách, rèn luyện kỹ năng và giúp mỗi học sinh tự tin khám phá giá trị của bản thân.

        Với quan điểm dạy học bằng cái tâm, giáo dục bằng trách nhiệm và phát triển bằng chất lượng, thầy luôn chú trọng xây dựng một môi trường học tập tích cực, nơi học sinh được quan tâm, lắng nghe, tôn trọng và tạo điều kiện phát triển toàn diện.

        Thầy tin rằng thành công của một trung tâm giáo dục không chỉ được đo bằng thành tích học tập, mà còn được thể hiện qua sự trưởng thành, tiến bộ và niềm tin của phụ huynh dành cho trung tâm.

        Hơn 22 năm là một hành trình của sự kiên trì, đổi mới và cống hiến. Với thầy Võ Đình Minh, giáo dục không chỉ là một nghề nghiệp, mà còn là sứ mệnh gieo những hạt giống tri thức, vun đắp những giá trị tốt đẹp và chắp cánh cho tương lai của thế hệ trẻ.

        TRUNG TÂM GIÁO DỤC KỸ NĂNG ABC – DẠY THÀNH TÂM – HỌC THÀNH TÀI.`,
        image: 'images/vodinhminh.jpg',
        fallbackImg: 'https://placehold.co/600x750/78350F/FFFFFF?text=Thay+Vo+Dinh+Minh'
    },

    {
        id: 'gv-2',
        category: 'chu-dep',
        subjectLabel: 'Tổ Khối Chữ Đẹp & Tiểu Học',
        badge: 'ĐH Sư Phạm TP.HCM',
        badgeClass: 'bg-[#1A73E8] text-white',
        themeColor: 'text-[#1A73E8]',
        boxBg: 'bg-blue-50/70 border-blue-100 text-slate-800',
        icon: 'fa-solid fa-award text-[#1A73E8]',
        name: 'Cô Mai Nguyễn Kim Uyên',
        degree: 'Cử nhân Sư phạm Tiểu học – ĐH Sư phạm TP.HCM',
        summary: 'Giáo viên nòng cốt Tổ khối Chữ đẹp & Tiền Tiểu học. Phương pháp hướng dẫn trực quan, nhẹ nhàng giúp học sinh tiến bộ rõ rệt từng nét chữ.',
        bio: `Cô Mai Nguyễn Kim Uyên tốt nghiệp Cử nhân Sư phạm Tiểu học tại Trường Đại học Sư phạm TP.HCM, hiện là giáo viên phụ trách chuyên môn Tổ khối Chữ đẹp tại Trung Tâm ABC.

        Cô có kinh nghiệm dày dặn trong việc kèm cặp học sinh rèn chữ cơ bản, chữ sáng tạo và chuẩn bị hành trang vào Lớp 1 cho các bé Tiền Tiểu học.

        Với phong cách giảng dạy nhẹ nhàng, tận tâm và bám sát từng học viên, cô giúp các em khắc phục nhanh các lỗi sai nét, viết đúng ly, đúng cỡ chữ và tự tin trình bày bài vở sạch đẹp trên lớp.`,
        image: 'images/mai-nguyen-kim-uyen.jpg',
        fallbackImg: 'https://placehold.co/600x450/1A73E8/FFFFFF?text=Mai+Nguyen+Kim+Uyen'
    },
    {
        id: 'gv-3',
        category: 'van-hoa',
        subjectLabel: 'Bộ Môn Vật Lý & Khoa Học',
        badge: 'Thạc sĩ Khoa học Vật chất',
        badgeClass: 'bg-[#78350F] text-white',
        themeColor: 'text-[#F97316]',
        boxBg: 'bg-[#FFFBEB] border-amber-100 text-amber-950',
        icon: 'fa-solid fa-atom text-[#F97316]',
        name: 'Thầy Nguyễn Vũ Quốc Toàn',
        degree: 'Cử nhân Sư phạm Vật lý & Thạc sĩ Khoa học Vật chất – ĐH Sư phạm TP.HCM',
        summary: 'Thạc sĩ Khoa học Vật chất, kinh nghiệm giảng dạy tại Trường THCS & THPT Đinh Tiên Hoàng (2019–2024). Chuyên sâu Vật lý phổ thông & luyện thi.',
        bio: `Thầy Nguyễn Vũ Quốc Toàn tốt nghiệp Cử nhân Sư phạm Vật lý và Thạc sĩ Khoa học Vật chất, chuyên ngành Vật lý nguyên tử tại Trường Đại học Sư phạm TP. Hồ Chí Minh.

        Với nền tảng chuyên môn được đào tạo bài bản cùng kinh nghiệm giảng dạy tại Trường THCS và THPT Đinh Tiên Hoàng (2019–2024), thầy có kiến thức chuyên sâu về bộ môn Vật lý và phương pháp giảng dạy ở trường phổ thông.

        Trong giảng dạy, thầy chú trọng giúp học sinh hiểu sâu bản chất kiến thức, phát triển tư duy logic, khả năng phân tích và kỹ năng giải quyết vấn đề.

        Chuyên môn: Vật lý phổ thông, củng cố kiến thức nền tảng, bồi dưỡng và nâng cao kiến thức Vật lý.

        Với tinh thần trách nhiệm và sự tận tâm trong công việc, thầy hướng đến việc đồng hành cùng học sinh trên hành trình chinh phục tri thức và phát triển năng lực học tập.`,
        image: 'images/nguyenvuquoctoan.jpg',
        fallbackImg: 'https://placehold.co/600x450/EA580C/FFFFFF?text=Thay+Nguyen+Vu+Quoc+Toan'
    },
    {
        id: 'gv-4',
        category: 'chu-dep',
        subjectLabel: 'Luyện Chữ Đẹp & Tiểu Học',
        badge: '10+ Năm Kinh Nghiệm',
        badgeClass: 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white',
        themeColor: 'text-[#F97316]',
        boxBg: 'bg-[#FFFBEB] border-amber-100 text-amber-950',
        icon: 'fa-solid fa-graduation-cap text-[#F97316]',
        name: 'Thầy Đống Đức Thắng',
        degree: 'Cử nhân Sư phạm Giáo dục Tiểu học – ĐH Sư phạm TP.HCM',
        summary: 'Hơn 10 năm trực tiếp giảng dạy và rèn chữ đẹp cho học sinh Tiểu học. Chuyên gia chỉnh tư thế ngồi, cách cầm bút 3 ngón và là Tổng quản lý Trung Tâm ABC.',
        bio: `Thầy Đống Đức Thắng tốt nghiệp Cử nhân Sư phạm Giáo dục Tiểu học tại Trường Đại học Sư phạm TP.HCM và hiện đảm nhiệm vai trò Tổng quản lý chuyên môn tại Trung Tâm ABC.

        Với hơn 10 năm trực tiếp giảng dạy và rèn chữ đẹp cho học sinh Tiền Tiểu học và Tiểu học, thầy là chuyên gia trong việc chỉnh sửa tư thế ngồi chuẩn, cách cầm bút 3 ngón đúng kỹ thuật và phương pháp luyện viết đẹp – viết nhanh không mỏi tay.

        Phương pháp của thầy kết hợp sự kiên nhẫn, khích lệ tâm lý lứa tuổi nhỏ giúp các bé yêu thích việc rèn chữ, hình thành tính cẩn thận, nề nếp ngay từ những nét bút đầu tiên.`,
        image: 'images/dong-duc-thang.jpg',
        fallbackImg: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 'gv-5',
        category: 'van-hoa',
        subjectLabel: 'Giáo Dục Tiểu Học',
        badge: '7 Năm Kinh Nghiệm',
        badgeClass: 'bg-[#F97316] text-white',
        themeColor: 'text-[#F97316]',
        boxBg: 'bg-orange-50/70 border-orange-100 text-slate-800',
        icon: 'fa-solid fa-graduation-cap text-[#F97316]',
        name: 'Cô Hoàng Thị Mỹ Tiên',
        degree: 'Cử nhân Giáo dục Tiểu học – ĐH Sư phạm TP.HCM',
        summary: 'Với 7 năm đồng hành cùng Trung tâm ABC, cô Mỹ Tiên luôn tận tâm, kiên nhẫn lắng nghe và áp dụng phương pháp giảng dạy phù hợp với tâm lý học sinh tiểu học.',
        bio: `Với nền tảng chuyên môn được đào tạo bài bản và tinh thần yêu nghề, cô Hoàng Thị Mỹ Tiên là một trong những thành viên luôn tận tâm, trách nhiệm và giàu nhiệt huyết tại Trung tâm Giáo dục Kỹ năng ABC.\n\nCô hiện sở hữu bằng Cử nhân Giáo dục Tiểu học – Trường Đại học Sư phạm Thành phố Hồ Chí Minh, qua đó xây dựng nền tảng kiến thức chuyên môn vững vàng và phương pháp giảng dạy phù hợp với tâm lý, đặc điểm phát triển của học sinh tiểu học.\n\nVới 7 năm đồng hành cùng Trung tâm ABC, cô Mỹ Tiên đã tích lũy nhiều kinh nghiệm trong quá trình giảng dạy, thấu hiểu những khó khăn của học sinh và luôn nỗ lực tìm ra phương pháp giúp các em tiếp thu kiến thức một cách hiệu quả, tự nhiên và đầy hứng thú.\n\nĐối với cô, mỗi học sinh đều có khả năng phát triển riêng. Người giáo viên không chỉ có nhiệm vụ truyền đạt kiến thức mà còn phải biết kiên nhẫn lắng nghe, khích lệ, đồng hành và giúp các em từng bước xây dựng sự tự tin trong học tập cũng như cuộc sống.`,
        image: 'images/hoangthimytien.jpg',
        fallbackImg: 'https://placehold.co/600x450/F97316/FFFFFF?text=Co+Hoang+Thi+My+Tien'
    },

];

const defaultStaticTeachers = [...teachersList];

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
    if (typeof supabaseClient === 'undefined') return;
    try {
        const { data, error } = await supabaseClient
            .from('teachers')
            .select('*')
            .order('sort_order', { ascending: true })
            .order('created_at', { ascending: false });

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
let showAllTeachers = false;

window.renderTeachersGrid = function () {
    const grid = document.getElementById('teachers-grid');
    if (!grid) return;

    const staffTeachers = teachersList.filter(t => t.id !== 'gv-leader');

    const filtered = currentTeacherFilter === 'all'
        ? staffTeachers
        : staffTeachers.filter(t => t.category === currentTeacherFilter);

    grid.innerHTML = filtered.map(teacher => `
        <div class="snap-start shrink-0 w-[85%] sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] bg-white rounded-3xl overflow-hidden shadow-lg shadow-amber-900/5 border border-amber-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between">
            <div>
                <div onclick="openTeacherDetail('${teacher.id}')" class="relative h-64 overflow-hidden bg-[#FFFBEB] cursor-pointer">
                    <img
                        src="${teacher.image}"
                        onerror="this.onerror=null;this.src='${teacher.fallbackImg}';"
                        alt="${teacher.name}"
                        class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/85 text-[#78350F] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm" title="Phóng to hồ sơ">
                        <i class="fa-solid fa-expand text-xs"></i>
                    </div>
                    <div class="absolute bottom-3 left-3 right-3">
                        <span class="inline-block max-w-full truncate ${teacher.badgeClass} text-[11px] font-bold px-3 py-1 rounded-full shadow">
                            ${teacher.badge}
                        </span>
                    </div>
                </div>

                <div class="p-5 pb-3">
                    <p class="text-[11px] font-bold uppercase tracking-wider ${teacher.themeColor} mb-1">${teacher.subjectLabel}</p>
                    <h3 onclick="openTeacherDetail('${teacher.id}')" class="font-display font-extrabold text-lg text-[#78350F] group-hover:text-[#EA580C] transition-colors mb-2 cursor-pointer">
                        ${teacher.name}
                    </h3>
                    <div class="flex items-start gap-2 text-xs font-medium mb-3 p-2.5 rounded-xl border ${teacher.boxBg}">
                        <i class="${teacher.icon} mt-0.5 shrink-0"></i>
                        <span class="line-clamp-2">${teacher.degree}</span>
                    </div>
                    <p class="text-xs text-slate-600 leading-relaxed line-clamp-3">
                        ${teacher.summary}
                    </p>
                </div>
            </div>

            <div class="px-5 pb-5 pt-3 mt-2 border-t border-slate-100 flex items-center justify-between">
                <button type="button" onclick="openTeacherDetail('${teacher.id}')" class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#EA580C] hover:text-[#78350F] transition-colors cursor-pointer">
                    <span>Xem chi tiết</span>
                    <i class="fa-solid fa-arrow-right text-xs"></i>
                </button>
                <a href="#dang-ky-form" class="text-xs font-semibold text-slate-500 hover:text-[#F97316] transition-colors">
                    Đăng ký học
                </a>
            </div>
        </div>
        `).join('');

    grid.scrollLeft = 0;

    const indicator = document.getElementById('teachers-count-indicator');
    if (indicator) {
        indicator.textContent = `Tổng cộng ${filtered.length} Thầy/Cô • Bấm mũi tên trái/phải để xem thêm`;
    }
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

    const bioParagraphs = teacher.bio
        .split('\n')
        .filter(p => p.trim() !== '')
        .map(p => `<p class="text-sm sm:text-base text-slate-700 leading-relaxed">${p}</p>`)
        .join('');

    body.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-5 gap-6 p-6 sm:p-8 pt-2">
            <div class="sm:col-span-2">
                <div class="aspect-[3/4] rounded-2xl overflow-hidden bg-[#FFFBEB] border border-amber-200 shadow-md">
                    <img
                        src="${teacher.image}"
                        onerror="this.onerror=null;this.src='${teacher.fallbackImg}';"
                        alt="${teacher.name}"
                        class="w-full h-full object-cover object-top"
                    />
                </div>
                <div class="mt-3 text-center">
                    <span class="inline-block ${teacher.badgeClass} text-xs font-bold px-3.5 py-1.5 rounded-full shadow-sm">
                        ${teacher.badge}
                    </span>
                </div>
            </div>

            <div class="sm:col-span-3 flex flex-col justify-between space-y-4">
                <div class="space-y-3">
                    <p class="text-xs font-bold uppercase tracking-wider ${teacher.themeColor}">${teacher.subjectLabel}</p>
                    <h3 class="font-display font-extrabold text-2xl text-[#78350F]">${teacher.name}</h3>

                    <div class="flex items-start gap-2.5 text-xs sm:text-sm font-semibold p-3 rounded-xl border ${teacher.boxBg}">
                        <i class="${teacher.icon} mt-0.5 shrink-0"></i>
                        <span>${teacher.degree}</span>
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

function detectDeviceOS() {
  const ua = navigator.userAgent || navigator.vendor || window.opera || "";
  const platform = navigator.platform || "";

  if (/android/i.test(ua)) {
    return {
      os: "android",
      label: "Android",
      iconClass: "fa-brands fa-google-play",
      badgeText: "Phát hiện thiết bị Android — Ưu tiên Google Play"
    };
  }

  const isIOS = /iPad|iPhone|iPod/.test(ua) || (platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIOS) {
    return {
      os: "ios",
      label: "iOS / iPadOS",
      iconClass: "fa-brands fa-apple",
      badgeText: "Phát hiện iPhone / iPad — Ưu tiên App Store"
    };
  }

  if (/Win/i.test(platform) || /Windows/i.test(ua)) {
    return {
      os: "windows",
      label: "Windows",
      iconClass: "fa-brands fa-windows",
      badgeText: "Đang dùng Windows — Chọn bản cài cho điện thoại/máy tính bảng của bé"
    };
  }

  return {
    os: "other",
    label: "Thiết bị khác",
    iconClass: "fa-solid fa-mobile-screen-button",
    badgeText: "Chọn nền tảng phù hợp bên dưới"
  };
}

function scrollSolutionsCarousel(direction) {
  const el = document.getElementById("solutions-carousel");
  if (!el) return;
  el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" });
}


