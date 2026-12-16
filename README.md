# web_ABC
// code Mẫu thêm giáo viên 
 // ================= MẪU THÊM GIÁO VIÊN MỚI (COPY KHỐI NÀY CHO GV-5, GV-6... GV-20) =================
    {
      id: 'gv-5', // ⚠️ Mỗi giáo viên phải có 1 mã id riêng không trùng (gv-5, gv-6, gv-7...)
      category: 'van-hoa', // Chọn 1 trong 3 nhóm để nút lọc hoạt động: 'chu-dep' | 'van-hoa' | 'nang-khieu'
      subjectLabel: 'Bộ Môn Toán & Tư Duy', // Tên bộ môn hiển thị chữ nhỏ phía trên tên Thầy/Cô
      badge: '8+ Năm Kinh Nghiệm', // Nhãn nổi bật đè lên góc dưới ảnh
      badgeClass: 'bg-[#1A73E8] text-white', // Màu nền nhãn (Cam: bg-[#F97316] | Xanh dương: bg-[#1A73E8] | Nâu: bg-[#78350F] | Xanh lá: bg-[#43A047])
      themeColor: 'text-[#1A73E8]', // Màu chữ bộ môn cho đồng bộ với badgeClass
      boxBg: 'bg-blue-50/70 border-blue-100 text-slate-800', // Màu khung bằng cấp
      icon: 'fa-solid fa-square-root-variable text-[#1A73E8]', // Icon bằng cấp (fa-graduation-cap, fa-book-open, fa-laptop-code, fa-award...)
      name: 'Cô Trần Thị Minh Anh',
      degree: 'Cử nhân Sư phạm Toán học – ĐH Sư phạm TP.HCM',
      summary: 'Mô tả ngắn gọn 2-3 dòng hiển thị ngoài thẻ trang chủ (tự động cắt gọn đều nhau).',
      bio: `Đoạn 1: Giới thiệu bằng cấp, trường tốt nghiệp và chức vụ tại Trung Tâm ABC.

Đoạn 2: Kinh nghiệm giảng dạy, các thành tích nổi bật hoặc số năm luyện thi.

Đoạn 3: Phương pháp giảng dạy và định hướng đồng hành cùng học sinh.`,
      image: 'images/ten-anh-giao-vien.jpg', // Đặt file ảnh trong thư mục images/ và ghi đúng tên file vào đây
      fallbackImg: 'https://placehold.co/600x450/1A73E8/FFFFFF?text=Co+Tran+Thi+Minh+Anh'
    }
  ];

  // ghi chú tài khoảng gmail : tuyensinhabc.edu@gmail.com pass : tuyenSinh@@


  
// ghi chú code mẫu để đăng tải tin tức , sự kiện , cuộc thi , thành tích
// SỰ KIỆN 
      {
        id: 'news-su-kien-1',
        category: 'su-kien', // <-- Trỏ vào nút: Sự kiện & Cuộc thi
        date: '15/12/2026',
        author: 'Ban Học Thuật ABC',
        title: 'Tiêu đề Sự kiện hoặc Cuộc thi mới',
        summary: 'Tóm tắt ngắn gọn 1-2 câu hiển thị ngoài thẻ bài viết...',
        content: 'Nội dung chi tiết về sự kiện hoặc cuộc thi.\n\nThời gian, địa điểm và đối tượng tham gia.',
        image: 'images/ten-anh-su-kien.jpg', // Hoặc 'video/ten-video.mp4'
        fallbackImg: 'https://placehold.co/700x450/F97316/FFFFFF?text=Su+Kien+ABC'
      },
// KHAI GIẢNG 
      {
        id: 'news-khai-giang-1',
        category: 'khai-giang', // <-- Trỏ vào nút: Lịch khai giảng
        date: '15/12/2026',
        author: 'Phòng Tuyển Sinh ABC',
        title: 'Thông báo Lịch khai giảng khóa mới tháng 12/2026',
        summary: 'Thông tin lịch học các lớp Luyện chữ đẹp, Văn hóa 1-12, Võ thuật, Cờ vua và Tin học IC3...',
        content: 'Chi tiết thời khóa biểu các ca học trong tuần và cuối tuần.\n\nPhụ huynh vui lòng liên hệ trực tiếp hoặc nhắn Zalo để xếp lớp phù hợp.',
        image: 'images/ten-anh-khai-giang.jpg', // Hoặc 'video/ten-video.mp4'
        fallbackImg: 'https://placehold.co/700x450/EA580C/FFFFFF?text=Khai+Giang+ABC'
      },
// GỐC CHIA SẼ 
      {
        id: 'news-chia-se-1',
        category: 'chia-se', // <-- Trỏ vào nút: Góc chia sẻ
        date: '15/12/2026',
        author: 'Thầy Võ Đình Minh',
        title: 'Bí quyết đồng hành cùng con học tập hiệu quả tại nhà',
        summary: 'Chia sẻ phương pháp giúp con rèn tính tự giác, tư thế ngồi chuẩn và yêu thích việc học...',
        content: 'Đoạn chia sẻ kinh nghiệm thực tế từ đội ngũ giáo viên Trung Tâm ABC.\n\nCác bước Ba/Mẹ có thể áp dụng ngay cùng con mỗi tối.',
        image: 'images/ten-anh-chia-se.jpg', // Hoặc 'video/ten-video.mp4'
        fallbackImg: 'https://placehold.co/700x450/D97706/FFFFFF?text=Goc+Chia+Se+ABC'
      },
web_trungtamABC/
├── index.html                  # Giao diện Trang chủ công khai (chỉ chứa HTML/CSS)
├── admin.html                  # Giao diện Trang quản trị CMS (chỉ chứa HTML/CSS)
├── images/                     # Kho ảnh tĩnh của website (logo, ảnh bìa, ảnh giáo viên...)
├── video/                      # Kho video tĩnh mẫu của website
│
├── js/                         # Toàn bộ mã nguồn xử lý logic
│   ├── config/
│   │   └── env.js              # Cấu hình kết nối Supabase & Cloudinary
│   ├── api/                    # Tầng giao tiếp dữ liệu (chỉ gọi API, không chạm vào HTML)
│   │   ├── auth.api.js         # API đăng nhập, xác thực OTP (AAL2) & đăng xuất
│   │   ├── media.api.js        # API nén ảnh WebP (Supabase) & upload video (Cloudinary)
│   │   ├── news.api.js         # API Thêm / Sửa / Xóa / Lấy bài viết & thống kê hệ thống
│   │   └── teachers.api.js     # API Thêm / Sửa / Xóa / Lấy hồ sơ giáo viên
│   └── pages/                  # Tầng điều khiển giao diện từng trang cụ thể
│       ├── home.page.js        # Logic điều khiển trang index.html
│       └── admin.page.js       # Logic điều khiển trang admin.html
│
└── backend/
    └── schema.sql              # Nơi lưu trữ mã SQL tạo bảng & phân quyền của Supabase
