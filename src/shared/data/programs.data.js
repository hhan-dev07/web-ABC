// Sources: docs/architecture/shared-core.md#3-srcshareddata-dữ-liệu-tĩnh-thuần-không-chứa-logic
export const programData = {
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
    duration: 'Các ngày trong tuần và cuối tuần',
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
        duration: 'từ thứ 2 đến chủ nhật hàng tuần',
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
        duration: 'từ thứ 2 đến chủ nhật hàng tuần',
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
