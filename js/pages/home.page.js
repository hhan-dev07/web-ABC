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


function formatProgramDurationHTML(durationRaw) {
    const parts = String(durationRaw || '')
        .split(/<br\s*\/?>/i)
        .map(s => s.trim())
        .filter(Boolean);

    if (parts.length <= 1) {
        const text = parts[0] || '';
        const formatted = text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
        return `<p class="text-sm font-semibold text-slate-800 mt-1.5 leading-snug">${escapeHtml(formatted)}</p>`;
    }

    return `
      <div class="mt-2 space-y-1.5">
        ${parts.map(line => {
            const colonIdx = line.indexOf(':');
            if (colonIdx > 0) {
                const dayLabel = escapeHtml(line.slice(0, colonIdx).trim());
                const timeVal = escapeHtml(line.slice(colonIdx + 1).trim());
                return `
                  <div class="flex items-start justify-between gap-2 bg-white/90 border border-[#FDE68A]/80 rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs">
                    <span class="font-extrabold text-[#451A03] shrink-0">${dayLabel}</span>
                    <span class="font-semibold text-slate-700 text-right">${timeVal}</span>
                  </div>
                `;
            }
            return `<p class="text-xs font-semibold text-slate-700">${escapeHtml(line)}</p>`;
        }).join('')}
      </div>
    `;
}

function renderProgramOutcomesHTML(outcomes) {
    if (!Array.isArray(outcomes) || outcomes.length === 0) return '';
    const isOdd = outcomes.length % 2 === 1;

    return `
      <div class="flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-2.5 pb-1 -mx-1 px-1 no-scrollbar sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 sm:overflow-visible">
        ${outcomes.map((item, idx) => {
            const raw = String(item || '').trim();
            const colonIdx = raw.indexOf(':');
            const spanClass = isOdd && idx === outcomes.length - 1 ? 'sm:col-span-2' : '';

            if (colonIdx > 0 && colonIdx <= 36) {
                const heading = escapeHtml(raw.slice(0, colonIdx).trim());
                const detail = escapeHtml(raw.slice(colonIdx + 1).trim());
                return `
                  <div class="shrink-0 snap-start w-[78%] sm:w-auto ${spanClass} bg-slate-50/90 hover:bg-amber-50/50 border border-slate-200/80 hover:border-[#FDE68A] rounded-2xl p-3 sm:p-3.5 transition-colors flex items-start gap-2.5">
                    <span class="w-5 h-5 rounded-full bg-emerald-100 text-[#43A047] flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                      <i class="fa-solid fa-check"></i>
                    </span>
                    <div class="min-w-0">
                      <p class="font-display font-extrabold text-[13px] text-[#451A03] leading-snug">${heading}</p>
                      <p class="text-xs text-slate-600 mt-0.5 leading-relaxed">${detail}</p>
                    </div>
                  </div>
                `;
            }

            return `
              <div class="shrink-0 snap-start w-[78%] sm:w-auto ${spanClass} bg-slate-50/90 hover:bg-amber-50/50 border border-slate-200/80 hover:border-[#FDE68A] rounded-2xl p-3 sm:p-3.5 transition-colors flex items-start gap-2.5">
                <span class="w-5 h-5 rounded-full bg-emerald-100 text-[#43A047] flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                  <i class="fa-solid fa-check"></i>
                </span>
                <p class="text-xs sm:text-[13px] text-slate-700 leading-relaxed min-w-0">${escapeHtml(raw)}</p>
              </div>
            `;
        }).join('')}
      </div>
    `;
}

function renderProgramCardHTML(data, subTabsHtml = '') {
    const safeImg = escapeAttrUrl(data.image);
    const safeFallback = escapeAttrUrl(data.fallbackImg);
    const safeTitle = escapeHtml(data.title);
    const isFullFrame = Boolean(data.fullFrame);

    const mobileMediaHtml = isFullFrame
        ? `
            <div class="lg:hidden space-y-3">
              <div class="w-full rounded-2xl overflow-hidden bg-amber-50/70 border border-amber-200/80 shadow-sm">
                <img src="${safeImg}" onerror="this.onerror=null;this.src='${safeFallback}';" alt="${safeTitle}" class="w-full h-auto object-contain" />
              </div>
              <div class="space-y-1.5">
                <span class="inline-block px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full border text-[11px] sm:text-xs font-bold leading-snug ${data.badgeClass || 'bg-emerald-50 text-[#43A047] border-emerald-200'}">
                  ${escapeHtml(data.badge || 'Chương trình Năng khiếu Trung Tâm ABC')}
                </span>
                <h3 class="font-display font-extrabold text-lg sm:text-2xl text-[#451A03] leading-snug">${safeTitle}</h3>
              </div>
            </div>
            <div class="hidden lg:block space-y-2.5">
              <span class="inline-block px-3 py-1 rounded-full border text-xs font-bold leading-snug ${data.badgeClass || 'bg-emerald-50 text-[#43A047] border-emerald-200'}">
                ${escapeHtml(data.badge || 'Chương trình Năng khiếu Trung Tâm ABC')}
              </span>
              <h3 class="font-display font-extrabold text-3xl text-[#451A03] leading-snug">${safeTitle}</h3>
            </div>
        `
        : `
            <div class="flex items-start gap-3.5 sm:gap-4 lg:block space-y-0 lg:space-y-2.5">
              <div class="lg:hidden relative w-28 h-28 sm:w-36 sm:h-28 shrink-0 rounded-2xl overflow-hidden bg-amber-50 border border-amber-200/80 shadow-sm">
                <img src="${safeImg}" onerror="this.onerror=null;this.src='${safeFallback}';" alt="${safeTitle}" class="w-full h-full object-cover object-top" />
              </div>
              <div class="min-w-0 flex-1 space-y-1.5 sm:space-y-2">
                <span class="inline-block px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full border text-[11px] sm:text-xs font-bold leading-snug ${data.badgeClass || 'bg-emerald-50 text-[#43A047] border-emerald-200'}">
                  ${escapeHtml(data.badge || 'Chương trình Năng khiếu Trung Tâm ABC')}
                </span>
                <h3 class="font-display font-extrabold text-lg sm:text-2xl lg:text-3xl text-[#451A03] leading-snug">${safeTitle}</h3>
              </div>
            </div>
        `;

    const desktopMediaHtml = isFullFrame
        ? `
          <div class="hidden lg:flex lg:col-span-5 min-w-0 bg-gradient-to-br from-[#FFFBEB] via-amber-50/70 to-orange-50/40 p-5 flex-col justify-between gap-4 border-l border-amber-100">
            <div class="flex-1 flex items-center justify-center">
              <img src="${safeImg}" onerror="this.onerror=null;this.src='${safeFallback}';" alt="${safeTitle}" class="w-full h-auto max-h-[420px] object-contain rounded-2xl shadow-md border border-amber-200/80 bg-white" />
            </div>
            <div class="bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-sm border border-amber-100">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-orange-100 text-[#F97316] flex items-center justify-center shrink-0">
                  <i class="fa-solid fa-mobile-screen-button text-lg"></i>
                </div>
                <div>
                  <p class="font-bold text-xs text-[#451A03]">Đồng bộ tiến độ trên App ABC Learning Hub</p>
                  <p class="text-[11px] text-slate-500">Cập nhật điểm danh, bài viết mẫu &amp; nhận xét của giáo viên sau mỗi tháng</p>
                </div>
              </div>
            </div>
          </div>
        `
        : `
          <div class="hidden lg:block lg:col-span-5 min-w-0 bg-amber-50 relative min-h-[280px]">
            <img src="${safeImg}" onerror="this.onerror=null;this.src='${safeFallback}';" alt="${safeTitle}" class="w-full h-full object-cover" />
            <div class="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-amber-100">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-orange-100 text-[#F97316] flex items-center justify-center shrink-0">
                  <i class="fa-solid fa-mobile-screen-button text-lg"></i>
                </div>
                <div>
                  <p class="font-bold text-xs text-[#451A03]">Đồng bộ tiến độ trên App ABC Learning Hub</p>
                  <p class="text-[11px] text-slate-500">Cập nhật điểm danh, bài viết mẫu &amp; nhận xét của giáo viên sau mỗi tháng</p>
                </div>
              </div>
            </div>
          </div>
        `;

    return `
        <div class="grid grid-cols-1 lg:grid-cols-12">
          <div class="lg:col-span-7 min-w-0 p-4 sm:p-7 lg:p-9 space-y-4 sm:space-y-5">
            ${subTabsHtml}
            ${mobileMediaHtml}

            <p class="text-slate-700 text-xs sm:text-[15px] leading-relaxed bg-red-50/45 border-l-4 border-[#DC2626] rounded-r-xl px-3.5 py-2 sm:px-4 sm:py-2.5">${escapeHtml(data.description)}</p>

            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full bg-[#43A047]"></span>
                  <h4 class="font-display font-extrabold text-xs uppercase tracking-wider text-[#451A03]">Mục tiêu đầu ra cam kết</h4>
                </div>
                <span class="sm:hidden text-[11px] text-slate-400 font-medium">Vuốt ngang <i class="fa-solid fa-arrow-right text-[10px]"></i></span>
              </div>
              ${renderProgramOutcomesHTML(data.outcomes)}
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-0.5">
              <div class="bg-[#FFFBEB]/90 p-3 sm:p-4 rounded-2xl border border-[#FDE68A]">
                <p class="text-[11px] font-extrabold text-[#78350F] uppercase tracking-wider flex items-center gap-1.5">
                  <i class="fa-regular fa-clock text-[#F97316]"></i>
                  <span>Lịch học</span>
                </p>
                ${formatProgramDurationHTML(data.duration)}
              </div>
              <div class="bg-blue-50/60 p-3 sm:p-4 rounded-2xl border border-blue-200/75 flex flex-col">
                <p class="text-[11px] font-extrabold text-[#1E3A8A] uppercase tracking-wider flex items-center gap-1.5">
                  <i class="fa-solid fa-book text-[#1A73E8]"></i>
                  <span>Giáo trình &amp; Học liệu</span>
                </p>
                <p class="text-xs sm:text-sm font-semibold text-slate-800 mt-1.5 leading-snug">${escapeHtml(data.curriculum)}</p>
              </div>
            </div>

            <div class="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100">
              <div class="min-w-0">
                ${data.schedule
                    ? `<p class="inline-flex items-start gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-1.5 sm:px-3.5 sm:py-2 leading-snug"><i class="fa-regular fa-calendar-check text-[#F97316] mt-0.5 shrink-0"></i><span>${escapeHtml(data.schedule)}</span></p>`
                    : ''
                }
              </div>
              <button type="button" onclick="consultProgramFromTab('${escapeHtml(data.chatTag)}')" class="shrink-0 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer">
                <i class="fa-solid fa-comments"></i>
                <span>Đăng ký học lộ trình này</span>
              </button>
            </div>
          </div>

          <!-- Desktop: Ảnh lớn bên phải -->
          ${desktopMediaHtml}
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
        <div class="pb-3 border-b border-slate-100">
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Chọn bộ môn năng khiếu:</p>
          <div class="max-w-full overflow-x-auto no-scrollbar inline-flex flex-nowrap items-center gap-0.5 p-1 rounded-full bg-slate-50 border border-slate-200/90 shadow-sm" role="tablist" aria-label="Chọn bộ môn năng khiếu">
            ${Object.entries(parentData.subPrograms).map(([key, item]) => `
              <button 
                type="button" 
                onclick="switchTalentSubTab('${key}')" 
                class="shrink-0 whitespace-nowrap px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-[13px] transition-all cursor-pointer ${key === subKey
            ? 'font-extrabold bg-white text-[#DC2626] shadow-sm border border-slate-200/80'
            : 'font-bold text-slate-500 hover:text-[#451A03] border border-transparent'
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
        btn.className = 'tab-btn shrink-0 xl:shrink whitespace-nowrap px-4 sm:px-5 xl:px-3 py-2.5 rounded-full font-display font-bold text-xs sm:text-sm text-slate-500 hover:text-[#451A03] border border-transparent transition-all flex items-center justify-center gap-1.5 cursor-pointer';
    });
    const activeBtn = document.getElementById(`tab-btn-${tabKey}`);
    if (activeBtn) {
        activeBtn.className = 'tab-btn tab-btn-active shrink-0 xl:shrink whitespace-nowrap px-4 sm:px-5 xl:px-3 py-2.5 rounded-full font-display font-extrabold text-xs sm:text-sm bg-white text-[#DC2626] shadow-sm border border-slate-200/80 transition-all flex items-center justify-center gap-1.5 cursor-pointer';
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
                            { action: 'show_all_10', label: 'Xem các câu hỏi thường gặp' }
                        ]
                    );
                } else {
                    appendBotMessage(
                        'Dạ Thầy đã nhận được câu hỏi của Ba/Mẹ! Để tư vấn chính xác nhất cho bé, Ba/Mẹ có thể chọn nhanh trong danh sách <strong>các câu hỏi thường gặp</strong> bên dưới hoặc để lại <strong>Số điện thoại/Zalo</strong> để Thầy Minh hỗ trợ trực tiếp nhé:',
                        [
                            { action: 'show_all_10', label: 'Xem các câu hỏi thường gặp' },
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


