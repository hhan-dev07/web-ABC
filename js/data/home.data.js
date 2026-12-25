// Static datasets and public endpoint constants for index.html
const CH_PLAY_URL = "https://play.google.com/store/apps/details?id=com.abcedu.app";
const APP_STORE_URL = "https://apps.apple.com/us/app/abc-learning-hub/id6783284168";


const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbytKX5aUU9Iz8i-A7jVClnaFrERoxNeQrHO8xXAjm9Ai3V1qTyfL7NuvK28ZYEgxm2cmw/exec";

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
        duration: 'Các ngày trong tuần & cuối tuần',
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
        schedule: 'Ca tối T2–CN (18:00–19:30 | 19:30–21:00) & lớp tăng cường cuối tuần',
        image: 'https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=800&q=80',
        fallbackImg: 'https://placehold.co/700x500/1A73E8/FFFFFF?text=Boi+Duong+THCS+6-9',
        chatTag: 'Văn hóa THCS (Lớp 6 – 9)'
    },


        'luyen-thi-thpt': {
        badge: 'Lớp 10 – 12 • Thi THPT',
        badgeClass: 'bg-orange-50 text-[#EA580C] border-orange-200',
        title: 'Bồi Dưỡng THPT (Lớp 10 – 12)',
        description: 'Vững 6 môn trọng tâm (Toán, Anh, Văn, Lý, Hóa, Sinh) và tự tin chinh phục kỳ thi THPT.',
        outcomes: [
            'Toán & KHTN: Chắc bản chất, giải nhanh trắc nghiệm & vận dụng cao.',
            'Văn & Anh: Viết luận mạch lạc, đọc hiểu chuẩn, tăng tốc làm bài.',
            'Luyện đề sát thực tế: Chữa lỗi theo từng chuyên đề, phân bổ thời gian.',
            'Kèm sát lực học: Chia nhóm phù hợp, theo dõi tiến độ định kỳ.'
        ],
        duration: 'Tất cả các ngày trong tuần',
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
                duration: 'từ thứ 2 đến chủ nhật hàng tuần',
                curriculum: 'Giáo trình Cờ vua thiếu nhi chuẩn Liên đoàn Cờ Việt Nam',
                schedule: 'Sáng/Chiều Thứ 7 – Chủ Nhật (08:30–10:00 hoặc 15:30–17:00)',
                image: 'images/covua.jpg',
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
                duration: 'từ thứ 2 đến chủ nhật hàng tuần',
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
                duration:'từ thứ 2 đến chủ nhật hàng tuần',
                curriculum: 'Giáo trình Mỹ thuật sáng tạo thiếu nhi theo từng độ tuổi',
                schedule: 'Sáng/Chiều Thứ 7 – Chủ Nhật (09:00–10:30 hoặc 14:00–15:30)',
                image: 'images/mithuat.jpg',
                fallbackImg: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=700&q=80',
                chatTag: 'Năng khiếu - Hội họa'
            },
            'kick-boxing': {
                tabLabel: '🥊 MMA',
                title: 'Bộ Môn Kickboxing Trẻ Em & Thanh Thiếu Niên',
                description: 'Bộ môn vận động cường độ cao giúp rèn sức bền tim mạch, giải phóng năng lượng tích cực, tăng tốc độ phản xạ và sự linh hoạt toàn thân.',
                outcomes: [
                    'Cải thiện thể lực toàn diện, tăng sức bền, sự nhanh nhạy và khả năng giữ thăng bằng.',
                    'Nắm vững kỹ thuật di chuyển, đấm – đá cơ bản an toàn với dụng cụ bảo hộ đạt chuẩn.',
                    'Giúp học sinh năng động, tự tin, giảm thời gian sử dụng thiết bị điện tử.'
                ],
                duration:'từ thứ 2 đến chủ nhật hàng tuần',
                curriculum: 'Giáo án thể lực & Kickboxing trẻ em chuẩn an toàn học đường',
                schedule: 'Tối Thứ 2 – Thứ 4 (18:00–19:30) hoặc Chiều Thứ 7 – Chủ Nhật',
                image: 'images/mma.jpg',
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
                duration: 'từ thứ 2 đến chủ nhật hàng tuần',
                curriculum: 'Giáo trình IC3 Spark & IC3 GS6 chuẩn Certiport (Hoa Kỳ)',
                schedule: 'Sáng/Chiều Thứ 7 – Chủ Nhật hoặc Tối T3–T5 (18:00–19:30)',
                image: 'images/tinhoc.jpg',
                fallbackImg: 'https://placehold.co/700x500/1A73E8/FFFFFF?text=Tin+Hoc+Quoc+Te+IC3',
                chatTag: 'Năng khiếu - Tin học IC3'
            }
        }
    }
};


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
        summary: '✨ HỘI CHỢ TÀI CHÍNH ABC – TRẢI NGHIỆM KINH DOANH, THẤU HIỂU GIÁ TRỊ ĐỒNG TIỀN, VỮNG BƯỚC TƯƠNG LAI!',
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
        answer: 'Dạ học phí tại ABC dao động từ <strong>550.000đ – 1.450.000đ/tháng</strong> tùy theo cấp học (Tiểu học, THCS, THPT) .',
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
        quote: 'Giáo dục không đơn thuần là truyền đạt kiến thức, mà còn là hành trình khơi dậy niềm đam mê học tập, nuôi dưỡng nhân cách và giúp mỗi học sinh tự tin khám phá giá trị của bản thân.',
        highlights: [
            '22+ năm cống hiến cho sự nghiệp giáo dục',
            'Giám đốc điều hành Trung tâm ABC',
            'Dạy học bằng cái tâm & trách nhiệm',
            'Xây dựng môi trường phát triển toàn diện'
        ],
        galleryImages: [
            { url: 'images/dontiepdaitruyenhinh.jpg', caption: 'Đón tiếp phóng viên nhà đài & báo chí tại Trung Tâm ABC' },
            { url: 'images/ban-tu-van.jpg', caption: 'Đội ngũ giáo viên & ban tư vấn học thuật Trung Tâm ABC' },
            { url: 'images/hoi-cho.jpg', caption: 'Hoạt động trải nghiệm Hội chợ Tài chính cùng học sinh' },
            { url: 'images/anh-bia.jpg', caption: 'Không khí lớp học vui tươi tại Trung Tâm ABC' }
        ],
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
        quote: 'Mỗi nét chữ đều là một bước rèn tính cẩn thận và tự tin cho học sinh ngay từ những năm đầu Tiểu học.',
        highlights: [
            'Cử nhân Sư phạm Tiểu học – ĐH Sư phạm TP.HCM',
            'Giáo viên nòng cốt Tổ khối Chữ đẹp',
            'Chuyên rèn chữ cơ bản & Tiền Tiểu học',
            'Hướng dẫn trực quan, bám sát từng học viên'
        ],
        galleryImages: [
            { url: 'images/ren-chu.jpg', caption: 'Giờ luyện chữ đẹp chuẩn ô ly cùng học sinh Tiểu học' },
            { url: 'images/lop-hoc.jpg', caption: 'Lớp học Tiểu học sôi nổi tại Trung Tâm ABC' }
        ],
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
        quote: 'Hiểu sâu bản chất kiến thức là chìa khóa giúp học sinh phát triển tư duy logic và tự tin giải quyết mọi dạng bài Vật lý.',
        highlights: [
            'Thạc sĩ Khoa học Vật chất – ĐH Sư phạm TP.HCM',
            'Cử nhân Sư phạm Vật lý',
            'Kinh nghiệm tại THCS & THPT Đinh Tiên Hoàng (2019–2024)',
            'Chuyên sâu Vật lý phổ thông & nâng cao'
        ],
        galleryImages: [
            { url: 'images/lop-hoc.jpg', caption: 'Không gian học tập tại Trung Tâm ABC' },
            { url: 'images/ban-tu-van.jpg', caption: 'Đội ngũ giáo viên chuyên môn Trung Tâm ABC' }
        ],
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
        subjectLabel: 'Giáo Dục Tiểu Học',
        badge: 'Giảng Viên Chuyên Môn',
        badgeClass: 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white',
        themeColor: 'text-[#F97316]',
        boxBg: 'bg-[#FFFBEB] border-amber-100 text-amber-950',
        icon: 'fa-solid fa-graduation-cap text-[#F97316]',
        name: 'Thầy Đống Đức Thắng',
        degree: 'Cử nhân Đại học Sư phạm TP.HCM – Chuyên ngành Giáo dục Tiểu học',
        quote: 'Mỗi học sinh có tốc độ tiếp thu khác nhau; sự kiên nhẫn, nghiêm túc và khích lệ đúng lúc sẽ giúp các em tự tin tỏa sáng.',
        highlights: [
            'Cử nhân Giáo dục Tiểu học – ĐH Sư phạm TP.HCM',
            'Chuyên nền tảng đọc, viết & tư duy Toán học',
            'Rèn sự tự giác, kỷ luật & thói quen học tập tốt',
            'Điều chỉnh phương pháp sát từng học sinh'
        ],
        galleryImages: [
            { url: 'images/ren-chu.jpg', caption: 'Học sinh thực hành viết bài cẩn thận trên lớp' },
            { url: 'images/lop-hoc.jpg', caption: 'Hoạt động phát biểu xây dựng bài của học sinh Tiểu học' }
        ],
        summary: 'Chú trọng xây dựng nền tảng kiến thức Tiểu học vững chắc, phát triển kỹ năng đọc, viết, trình bày và tư duy Toán học; rèn sự tự giác, tính kỷ luật và niềm yêu thích học tập.',
        bio: `Thầy Đống Đức Thắng tốt nghiệp Cử nhân Đại học Sư phạm TP.HCM – Chuyên ngành Giáo dục Tiểu học, đảm nhiệm vai trò Giảng viên chuyên môn tại Trung Tâm ABC.

Với kinh nghiệm giảng dạy và đồng hành cùng học sinh tiểu học, thầy luôn chú trọng xây dựng nền tảng kiến thức vững chắc, rèn luyện tính cẩn thận và hình thành những thói quen học tập tích cực cho từng em.

Trong quá trình giảng dạy, thầy đặc biệt quan tâm đến việc phát triển kỹ năng đọc, viết, trình bày và tư duy Toán học. Thầy luôn quan niệm rằng mỗi học sinh có khả năng tiếp thu và tốc độ phát triển khác nhau; vì vậy, phương pháp giảng dạy được điều chỉnh phù hợp với từng em, kết hợp giữa sự nghiêm túc, kiên nhẫn và khích lệ để các em tự tin hơn.

Không chỉ dạy kiến thức, thầy còn mong muốn giúp mỗi học sinh hình thành sự tự giác, tính kỷ luật và niềm yêu thích học tập.`,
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
        quote: 'Người giáo viên không chỉ truyền đạt kiến thức mà còn cần kiên nhẫn lắng nghe, khích lệ và đồng hành để mỗi em tự tin mỗi ngày.',
        highlights: [
            '7 năm đồng hành cùng Trung Tâm ABC',
            'Cử nhân Giáo dục Tiểu học – ĐH Sư phạm TP.HCM',
            'Thấu hiểu tâm lý học sinh Tiểu học',
            'Phương pháp học tự nhiên, tạo hứng thú'
        ],
        galleryImages: [
            { url: 'images/lop-hoc.jpg', caption: 'Không khí lớp học Tiểu học tràn đầy năng lượng' },
            { url: 'images/hoi-cho.jpg', caption: 'Cô trò cùng tham gia hoạt động ngoại khóa tại ABC' }
        ],
        summary: 'Với 7 năm đồng hành cùng Trung tâm ABC, cô Mỹ Tiên luôn tận tâm, kiên nhẫn lắng nghe và áp dụng phương pháp giảng dạy phù hợp với tâm lý học sinh tiểu học.',
        bio: `Với nền tảng chuyên môn được đào tạo bài bản và tinh thần yêu nghề, cô Hoàng Thị Mỹ Tiên là một trong những thành viên luôn tận tâm, trách nhiệm và giàu nhiệt huyết tại Trung tâm Giáo dục Kỹ năng ABC.\n\nCô hiện sở hữu bằng Cử nhân Giáo dục Tiểu học – Trường Đại học Sư phạm Thành phố Hồ Chí Minh, qua đó xây dựng nền tảng kiến thức chuyên môn vững vàng và phương pháp giảng dạy phù hợp với tâm lý, đặc điểm phát triển của học sinh tiểu học.\n\nVới 7 năm đồng hành cùng Trung tâm ABC, cô Mỹ Tiên đã tích lũy nhiều kinh nghiệm trong quá trình giảng dạy, thấu hiểu những khó khăn của học sinh và luôn nỗ lực tìm ra phương pháp giúp các em tiếp thu kiến thức một cách hiệu quả, tự nhiên và đầy hứng thú.\n\nĐối với cô, mỗi học sinh đều có khả năng phát triển riêng. Người giáo viên không chỉ có nhiệm vụ truyền đạt kiến thức mà còn phải biết kiên nhẫn lắng nghe, khích lệ, đồng hành và giúp các em từng bước xây dựng sự tự tin trong học tập cũng như cuộc sống.`,
        image: 'images/hoangthimytien.jpg',
        fallbackImg: 'https://placehold.co/600x450/F97316/FFFFFF?text=Co+Hoang+Thi+My+Tien'
    },

];

const defaultStaticTeachers = [...teachersList];

// Dữ liệu mẫu Học sinh thành tích cao (hiển thị dự phòng khi bảng top_students chưa có dữ liệu)
const topStudentLevelMeta = {
  'tieu-hoc': { label: 'Tiểu học', badge: 'bg-amber-100 text-amber-800' },
  'thcs': { label: 'THCS', badge: 'bg-blue-100 text-blue-800' },
  'thpt': { label: 'THPT', badge: 'bg-emerald-100 text-emerald-800' }
};

const defaultTopStudents = [
  {
    id: 'hs-sample-1',
    level: 'tieu-hoc',
    name: 'Bé Bảo Châu',
    school: 'Tiểu học Bình Hưng Hòa – Bình Tân',
    score: '920',
    scoreLabel: 'IC3 Spark',
    achievement: 'Đạt 920/1000 điểm chứng chỉ Tin học Quốc tế IC3 Spark ngay lần thi đầu tiên (dữ liệu mẫu — có thể thay bằng học sinh thật trong trang Admin).',
    image: 'images/thuc-hanh-ic3.jpg',
    fallbackImg: 'https://placehold.co/600x450/FFFBEB/78350F?text=Tieu+Hoc+ABC'
  },
  {
    id: 'hs-sample-2',
    level: 'thcs',
    name: 'Hoàng Nam',
    school: 'THCS Tân Bình – TP.HCM',
    score: '9.5',
    scoreLabel: 'Toán HK1',
    achievement: 'Bứt phá điểm số môn Toán và KHTN nhờ lộ trình kèm sát tại Trung Tâm ABC (dữ liệu mẫu — có thể thay bằng học sinh thật trong trang Admin).',
    image: 'images/lop-hoc.jpg',
    fallbackImg: 'https://placehold.co/600x450/EFF6FF/1A73E8?text=THCS+ABC'
  },
  {
    id: 'hs-sample-3',
    level: 'thpt',
    name: 'Minh Khôi',
    school: 'THPT Bình Tân – TP.HCM',
    score: '9.0+',
    scoreLabel: 'Lý • Toán',
    achievement: 'Thành tích xuất sắc trong kỳ kiểm tra học kỳ khối THPT (dữ liệu mẫu — có thể thay bằng học sinh thật trong trang Admin).',
    image: 'images/anh-bia.jpg',
    fallbackImg: 'https://placehold.co/600x450/ECFDF5/43A047?text=THPT+ABC'
  }
];

