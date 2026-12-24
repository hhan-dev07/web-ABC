// Sources: docs/architecture/shared-core.md#3-srcshareddata-dữ-liệu-tĩnh-thuần-không-chứa-logic; docs/database/schema.md#1-bảng-news_posts
export const newsCategoryMeta = {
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

export const eventStatusMeta = {
  draft: {
    label: 'Bản nháp',
    badgeClass: 'bg-amber-100 text-amber-800'
  },
  published: {
    label: 'Đã xuất bản',
    badgeClass: 'bg-emerald-100 text-emerald-800'
  },
  upcoming: {
    label: 'Sắp diễn ra',
    badgeClass: 'bg-emerald-100 text-emerald-800'
  },
  ended: {
    label: 'Đã kết thúc',
    badgeClass: 'bg-slate-200 text-slate-700'
  }
};

export const defaultStaticNewsPosts = [
  {
    id: 'news-1',
    category: 'su-kien',
    status: 'published',
    is_featured: false,
    event_date: null,
    location: null,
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
    status: 'published',
    is_featured: false,
    event_date: null,
    location: null,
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
    status: 'published',
    is_featured: false,
    event_date: null,
    location: null,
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
    status: 'published',
    is_featured: false,
    event_date: null,
    location: null,
    date: '15/12/2026',
    author: 'Ban Học Thuật ABC',
    title: 'Trung tâm ABC vinh dự đón tiếp phóng viên nhà đài và báo chí đến thăm',
    summary: 'Trung tâm ABC vinh dự đón tiếp các phóng viên nhà đài và báo chí đến thăm, tìm hiểu môi trường học tập, hoạt động giáo dục và những giá trị lan tỏa đến học sinh.',
    content: 'Trung tâm ABC vô cùng vinh dự khi có dịp được đón tiếp các phóng viên nhà đài và báo chí đến thăm, tìm hiểu về môi trường học tập, các hoạt động giáo dục cũng như những giá trị mà trung tâm đang xây dựng và lan tỏa.\n\nĐây không chỉ là niềm vui và sự tự hào của Trung tâm ABC mà còn là một dấu mốc đáng nhớ đối với toàn thể đội ngũ thầy cô giáo, các em học sinh. Sự quan tâm của các cơ quan truyền thông là nguồn động viên to lớn, tiếp thêm động lực để ABC không ngừng đổi mới, nâng cao chất lượng giảng dạy và mang đến những trải nghiệm học tập tích cực, ý nghĩa cho các em.\n\nTrung tâm ABC luôn tự hào về hành trình gieo mầm tri thức, nuôi dưỡng ước mơ và đồng hành cùng các em học sinh trên con đường trưởng thành.\n\nXin chân thành cảm ơn sự quan tâm, ghé thăm và những tình cảm quý báu mà các phóng viên nhà đài, báo chí đã dành cho Trung tâm ABC.\n\nABC – DẠY THÀNH TÂM, HỌC THÀNH TÀI.',
    image: 'images/dontiepdaitruyenhinh.jpg',
    fallbackImg: 'https://placehold.co/700x450/F97316/FFFFFF?text=Doan+Tiep+Dai+Truyen+Hinh'
  }
];
