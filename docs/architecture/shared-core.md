# Tầng lõi dùng chung (`src/shared/`)

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Đặc tả tầng lõi dùng chung (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-29T09:20+07:00 |
| Updated by | HoangDang |
| Phạm vi | Thiết kế chi tiết `src/shared/` (`config/`, `api/`, `data/`, `utils/`, `styles/`) cho Vite MPA (`TASK-002`, `DRAFT`) |

## 1. `src/shared/config/env.js`
Đọc biến môi trường Vite (`import.meta.env.VITE_*` — **chỉ key công khai phía client**):
- `SUPABASE_URL`: từ `VITE_SUPABASE_URL`
- `SUPABASE_ANON_KEY`: từ `VITE_SUPABASE_ANON_KEY`
- `CLOUDINARY_CONFIG`: `{ cloudName, uploadPreset }` từ `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`
- `APP_LINKS`: `{ chPlay, appStore }` *(chuyển từ `home.page.js`)*
- `ZALO_URL`: liên kết Zalo trung tâm dùng chung
- *(Tùy chọn legacy)* `GOOGLE_SCRIPT_URL`: chỉ giữ lại nếu HoangDang muốn sync webhook phụ sau khi đã lưu bảng `leads` trên Supabase.

## 2. `src/shared/api/` (nơi duy nhất gọi mạng / BaaS)
| File | Nguồn hiện tại | Exports chính | Thay đổi so với hiện tại |
| --- | --- | --- | --- |
| `supabase.client.js` | `js/config/env.js` | `supabaseClient` | Khởi tạo singleton từ gói npm `@supabase/supabase-js` |
| `auth.api.js` | `js/api/auth.api.js` | `AuthAPI` (`getSession`, `getAAL`, `listFactors`, `unenrollFactor`, `enrollTOTP`, `verifyOTP`, `signIn`, `signOut`) | Export ES Module, import `supabaseClient` |
| `news.api.js` | `js/api/news.api.js` | `NewsAPI` (`getPublic`, `getAll`, `create`, `update`, `delete`, `getSystemStats`) | `getPublic()` lọc `status IN ('published', 'ended')`, ưu tiên `is_featured` cho `/`; `getAll()` lấy cả `draft` cho `/admin` |
| `teachers.api.js` | `js/api/teachers.api.js` | `TeachersAPI` (`getAll`, `getById`, `count`, `create`, `update`, `delete`) | Ưu tiên `is_pinned DESC` (tự fallback nếu DB chưa migrate); dùng chung cho `src/public/teachers.js` và `src/admin/teacher-manager.js` |
| `media.api.js` | `js/api/media.api.js` | `MediaAPI` (`compressImageToWebP`, `uploadImageToSupabase`, `removeFromSupabase`, `uploadVideoToCloudinary`) | Giữ giới hạn video ≤100 MB & nén WebP phía client |
| `leads.api.js` | *(mới — thay `sendToGoogleSheets`)* | `LeadsAPI` (`submit`, `getAll`, `countNew`, `updateStatus`, `remove`, `toCsv`) | `submit()` **`INSERT` trực tiếp vào bảng Supabase `leads`** trả về `{ data, error }` thật; các hàm quản lý yêu cầu session `aal2` |
| `students.api.js` | *(port từ `origin/huuan`)* | `StudentsAPI` (`getAll`, `count`, `create`, `update`, `delete`) | CRUD bảng `top_students` (`sort_order` tăng dần, `created_at` giảm dần), lọc theo `level` (`all` \| `tieu-hoc` \| `thcs` \| `thpt`) |
| `announcements.api.js` | *(port từ `origin/huuandev`)* | `AnnouncementsAPI` (`getAll`, `count`, `create`, `update`, `delete`) | CRUD bảng `announcements` (hỗ trợ lọc `onlyActive` cho chuông thông báo `/`) |
| `site-settings.api.js` | *(mới — `FR-016`)* | `SiteSettingsAPI` (`getAll`, `upsert`, `remove`) | Đọc/ghi cấu hình động bảng `site_settings` (1 query cho `/`, upsert/reset cho `/admin`) |

## 3. `src/shared/data/` (dữ liệu tĩnh thuần, không chứa logic)
| File | Chuyển từ (`js/pages/home.page.js`) | Nội dung |
| --- | --- | --- |
| `programs.data.js` | `programData` | 5 chương trình (`luyen-chu`, `tieu-hoc`, `van-hoa-6-9` dùng `images/THCS.jpg`, `luyen-thi-thpt` dùng `images/THPT.jpg`, `nang-khieu-ic3` + 5 sub-tabs); lịch học thống nhất `'Tất cả các ngày trong tuần'` |
| `faq.data.js` | `faqKnowledgeBase` | 9 câu hỏi-đáp (bỏ mục công khai học phí `faq_2`) + danh sách `keywords` cho chatbox "Thầy Minh" |
| `fallback-news.data.js` | `defaultStaticNewsPosts`, `newsCategoryMeta` | 4 bài mẫu dự phòng (bổ sung `status: 'published'`, `is_featured`, `event_date`, `location`) + nhãn/màu 3 danh mục tin & badge trạng thái sự kiện |
| `fallback-teachers.data.js` | `defaultStaticTeachers`, `mapTeacherTheme` | 5 hồ sơ mẫu (gồm `gv-leader`), theme theo nhóm giáo viên & helper thuần `parseTeacherHighlights()` |
| `fallback-students.data.js` | *(port từ `origin/huuan`)* | `DEFAULT_STUDENT_FALLBACK_IMG`, `topStudentLevelMeta`, `defaultTopStudents` (3 hồ sơ mẫu) & hàm `normalizeStudentRow(row)` |
| `announcements.data.js` | *(port từ `origin/huuandev`)* | Hàm thuần `normalizeAnnouncementRow(row)` làm sạch/kiểm tra `ctaLink` (`#anchor` hoặc `isSafeUrl`) & `imageUrl` |
| `site-settings.data.js` | *(mới — `FR-016`)* | `SITE_SETTING_KEYS`, `DEFAULT_PAGE_INFO`, `DEFAULT_FACILITIES`, `DEFAULT_TESTIMONIALS`, `PROGRAM_EDITOR_OPTIONS` và các hàm merge/validate thuần (`mergePageInfo`, `mergeSocialProof`, `mergeProgramsData`, `normalizeFaqList`, `stripHtmlForEditor`, `rowsToSettingsMap`) |

## 4. `src/shared/utils/` (hàm thuần dùng chung)
| File | Exports chính | Mục đích & điểm chuẩn hóa |
| --- | --- | --- |
| `dom.js` | `escapeHtml`, `openModal`, `closeModal`, `bindEscapeToClose` | Chống XSS khi render template; đóng/mở modal thống nhất |
| `phone.js` | `normalizeVNPhone(rawPhone)` | **Nguồn chuẩn duy nhất** cho SĐT Việt Nam (`+84`, `84`, 9 số tự bù `0`, regex `^0[35789]\d{8}$`), thay thế 3 bản regex rải rác |
| `date.js` | `formatNewsDate`, `formatEventDateTime`, `getEventBadge` | Định dạng ngày/giờ VN; tính tự động badge *"Sắp diễn ra"* / *"Đã kết thúc"* theo `status` và `event_date` |
| `media-url.js` | `parseYouTubeId`, `parseDriveFileId`, `isVideoUrl`, `buildNewsMediaHTML` | Gom logic nhận diện YouTube / Google Drive / Cloudinary / MP4 dùng chung cho `/` và `/admin` |
| `device.js` | `detectDeviceOS()` | Nhận diện `android`, `ios`, `windows`, `other` cho nút/modal tải app |

## 5. `src/shared/styles/main.css`
- Khai báo Tailwind CSS build (thay Tailwind Play CDN trên cả `index.html` và `admin.html`).
- Định nghĩa token màu thương hiệu (`brandBrown`, `brandOrange`, `brandAmber`, `brandBlue`, `brandGreen`), typography (`Be Vietnam Pro`, `Plus Jakarta Sans`), scrollbar, skeleton shimmer và lớp tôn trọng `prefers-reduced-motion`.

## Nguồn và phạm vi
- **Đặc tả gốc:** [../02_REQUIREMENTS.md](../02_REQUIREMENTS.md), [../03_DESIGN.md](../03_DESIGN.md).
- **Căn cứ khảo sát:** `js/config/env.js`, `js/api/*.js`, `js/pages/home.page.js`, `js/pages/admin.page.js`.
- **Trạng thái:** `DRAFT`.
