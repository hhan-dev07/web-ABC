// Sources: docs/architecture/shared-core.md#3-srcshareddata-dữ-liệu-tĩnh-thuần-không-chứa-logic
export const defaultStaticTeachers = [
  {
    id: 'gv-leader',
    isPinned: true,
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
    subjectLabel: 'Giáo Dục Tiểu Học',
    badge: 'Giảng Viên Chuyên Môn',
    badgeClass: 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white',
    themeColor: 'text-[#F97316]',
    boxBg: 'bg-[#FFFBEB] border-amber-100 text-amber-950',
    icon: 'fa-solid fa-graduation-cap text-[#F97316]',
    name: 'Thầy Đống Đức Thắng',
    degree: 'Cử nhân Đại học Sư phạm TP.HCM – Chuyên ngành Giáo dục Tiểu học',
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
    summary: 'Với 7 năm đồng hành cùng Trung tâm ABC, cô Mỹ Tiên luôn tận tâm, kiên nhẫn lắng nghe và áp dụng phương pháp giảng dạy phù hợp với tâm lý học sinh tiểu học.',
    bio: `Với nền tảng chuyên môn được đào tạo bài bản và tinh thần yêu nghề, cô Hoàng Thị Mỹ Tiên là một trong những thành viên luôn tận tâm, trách nhiệm và giàu nhiệt huyết tại Trung tâm Giáo dục Kỹ năng ABC.\n\nCô hiện sở hữu bằng Cử nhân Giáo dục Tiểu học – Trường Đại học Sư phạm Thành phố Hồ Chí Minh, qua đó xây dựng nền tảng kiến thức chuyên môn vững vàng và phương pháp giảng dạy phù hợp với tâm lý, đặc điểm phát triển của học sinh tiểu học.\n\nVới 7 năm đồng hành cùng Trung tâm ABC, cô Mỹ Tiên đã tích lũy nhiều kinh nghiệm trong quá trình giảng dạy, thấu hiểu những khó khăn của học sinh và luôn nỗ lực tìm ra phương pháp giúp các em tiếp thu kiến thức một cách hiệu quả, tự nhiên và đầy hứng thú.\n\nĐối với cô, mỗi học sinh đều có khả năng phát triển riêng. Người giáo viên không chỉ có nhiệm vụ truyền đạt kiến thức mà còn phải biết kiên nhẫn lắng nghe, khích lệ, đồng hành và giúp các em từng bước xây dựng sự tự tin trong học tập cũng như cuộc sống.`,
    image: 'images/hoangthimytien.jpg',
    fallbackImg: 'https://placehold.co/600x450/F97316/FFFFFF?text=Co+Hoang+Thi+My+Tien'
  }
];

export const teachersList = defaultStaticTeachers;

/**
 * Parse teacher highlight items from either an array or newline-delimited text.
 */
export function parseTeacherHighlights(input) {
  if (Array.isArray(input)) {
    return input.map((item) => String(item || '').trim()).filter(Boolean);
  }
  if (typeof input === 'string') {
    return input.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  }
  return [];
}

export function mapTeacherTheme(category) {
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
  if (category === 'tro-giang') {
    return {
      badgeClass: 'bg-purple-600 text-white',
      themeColor: 'text-purple-700',
      boxBg: 'bg-purple-50/70 border-purple-100 text-slate-800',
      icon: 'fa-solid fa-chalkboard-user text-purple-600',
      fallbackImg: 'https://placehold.co/600x450/7C3AED/FFFFFF?text=Tro+Giang+ABC'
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
