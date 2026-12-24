// Home page controller for index.html
function applyDetectedDeviceOS() {
    const info = detectDeviceOS();
    const modalIcon = document.getElementById("modal-os-icon");
    const modalBadge = document.getElementById("modal-detected-os");
    if (modalIcon) modalIcon.className = info.iconClass;
    if (modalBadge) modalBadge.textContent = info.badgeText;
}

function openSmartAppStore(event) {
    if (event) event.preventDefault();
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;

    if (/android/i.test(userAgent)) {
        window.open(CH_PLAY_URL, "_blank");
    } else if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
        window.open(APP_STORE_URL, "_blank");
    } else {
        applyDetectedDeviceOS();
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


function renderProgramCardHTML(data, subTabsHtml = '') {
    return `
        <div class="grid grid-cols-1 lg:grid-cols-12">
          <div class="lg:col-span-7 min-w-0 p-5 sm:p-10 space-y-5">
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
                <p class="text-xs font-bold text-[#78350F] uppercase"><i class="fa-regular fa-clock text-[#F97316] mr-1"></i>lịch Học</p>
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

          <div class="lg:col-span-5 min-w-0 bg-amber-50 relative min-h-[280px]">
            <img src="${data.image}" onerror="this.onerror=null;this.src='${data.fallbackImg}';" alt="${data.title}" class="w-full h-full object-cover" />
            <div class="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-amber-100">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-orange-100 text-[#F97316] flex items-center justify-center shrink-0">
                  <i class="fa-solid fa-mobile-screen-button text-lg"></i>
                </div>
                <div>
                  <p class="font-bold text-xs text-[#78350F]">Đồng bộ tiến độ trên App ABC Learning Hub</p>
                  <p class="text-[11px] text-slate-500">Cập nhật điểm danh, bài viết mẫu &amp; nhận xét của giáo viên sau mỗi tháng</p>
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

    // 4. Form Đăng ký học chính trên trang
    const leadForm = document.getElementById('lead-form');
    if (leadForm) {
        leadForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const nameInput = document.getElementById('parent-name');
            const phoneInput = document.getElementById('parent-phone');
            const programInput = document.getElementById('program-interest');
            const successBox = document.getElementById('lead-form-success');
            const submitBtn = this.querySelector('button[type="submit"]');

            const parentName = nameInput ? nameInput.value.trim() : '';
            const rawPhone = phoneInput ? phoneInput.value.trim() : '';
            const program = programInput ? programInput.value.trim() : 'Đăng ký tư vấn';
            const validPhone = validateAndFormatVNPhone(rawPhone);

            if (!validPhone) {
                alert(`Số điện thoại "${rawPhone}" chưa hợp lệ! Ba/Mẹ vui lòng nhập đúng 10 chữ số (bắt đầu bằng 03, 05, 07, 08 hoặc 09, ví dụ: 0901234567) để Thầy Minh liên hệ Zalo nhé!`);
                if (phoneInput) phoneInput.focus();
                return;
            }

            if (phoneInput) phoneInput.value = validPhone;
            if (submitBtn) submitBtn.disabled = true;

            const res = await sendToGoogleSheets({
                parentName: parentName,
                parentPhone: validPhone,
                program: program,
                source: 'Form Đăng Ký Website'
            });

            if (submitBtn) submitBtn.disabled = false;
            if (!res.ok) {
                alert('Không thể gửi đăng ký do mất kết nối mạng. Ba/Mẹ vui lòng kiểm tra Internet hoặc nhắn trực tiếp Zalo 0903932858 nhé!');
                return;
            }

            if (successBox) successBox.classList.remove('hidden');
            this.reset();
        });
    }

    // 5. Form Chatbox Tư Vấn Phụ Huynh
    const chatInputForm = document.getElementById('chat-input-form');
    const chatTextInput = document.getElementById('chat-text-input');
    if (chatInputForm && chatTextInput) {
        chatInputForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const text = chatTextInput.value.trim();
            if (!text) return;

            appendUserMessage(text);
            chatTextInput.value = '';

            setTimeout(async () => {
                const phoneMatch = text.match(/(0|\+84)[0-9\s.-]{8,12}/);
                const validPhone = phoneMatch ? validateAndFormatVNPhone(phoneMatch[0]) : null;
                if (validPhone) {
                    const res = await sendToGoogleSheets({
                        parentName: 'Phụ huynh qua Chatbox',
                        parentPhone: validPhone,
                        program: text,
                        source: 'Chatbox Thầy Minh (Tin nhắn)'
                    });
                    if (!res.ok) {
                        appendBotMessage(
                            '⚠️ Hiện thiết bị đang mất kết nối mạng nên chưa ghi nhận được SĐT. Ba/Mẹ vui lòng thử lại hoặc nhắn trực tiếp Zalo <strong>0903932858</strong> giúp Thầy nhé!'
                        );
                        return;
                    }
                    appendBotMessage(
                        `Cảm ơn Ba/Mẹ đã để lại thông tin (<strong>${escapeHtml(validPhone)}</strong>)! Thầy Minh đã ghi nhận và sẽ kết bạn Zalo tư vấn chi tiết lộ trình &amp; lịch học cho bé ngay bây giờ ạ.`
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

    // 6. Đóng các Modal khi bấm ra vùng nền tối bên ngoài
    const appModalEl = document.getElementById('app-choice-modal');
    if (appModalEl) {
        appModalEl.addEventListener('click', function (e) {
            if (e.target === appModalEl) closeAppModal();
        });
    }
    const newsDetailModalEl = document.getElementById('news-detail-modal');
    if (newsDetailModalEl) {
        newsDetailModalEl.addEventListener('click', function (e) {
            if (e.target === newsDetailModalEl) closeNewsDetailModal();
        });
    }

    // 7. Khởi chạy Chatbox, delegation & nhận diện thiết bị
    document.getElementById('news-grid')?.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-news-id]');
        if (btn) openNewsDetail(btn.dataset.newsId);
    });
    document.getElementById('chat-messages')?.addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-chat-action]');
        if (btn) handleChatAction(btn.dataset.chatAction, btn.dataset.chatLabel || '');
    });
    document.getElementById('teachers-grid')?.addEventListener('click', function (e) {
        const trigger = e.target.closest('[data-teacher-id]');
        if (trigger) window.openTeacherDetail(trigger.dataset.teacherId);
    });

    applyDetectedDeviceOS();
    initChat();
});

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

function scrollHorizontalCarousel(targetId) {
  const el = document.getElementById(targetId);
  if (!el) return;
  const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
  if (atEnd) {
    el.scrollTo({ left: 0, behavior: "smooth" });
  } else {
    el.scrollBy({ left: Math.max(el.clientWidth * 0.85, 240), behavior: "smooth" });
  }
}

function scrollSolutionsCarousel(direction) {
  const el = document.getElementById("solutions-carousel");
  if (!el) return;
  el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" });
}
const yearEl = document.getElementById('current-year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}


