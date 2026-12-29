// Chatbox consultation widget (Thay Minh FAQ + lead interception)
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
                <button type="button" data-chat-action="${escapeHtml(btn.action)}" data-chat-label="${escapeHtml(btn.label)}"
                        class="text-[11px] font-semibold bg-white hover:bg-[#78350F] text-[#78350F] hover:text-white border border-amber-300 px-2.5 py-1.5 rounded-full transition-colors text-left shadow-xs cursor-pointer">
                  ${escapeHtml(btn.label)}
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
          ${escapeHtml(text)}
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
            <span>Đăng ký học (${escapeHtml(contextNote)})</span>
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
        formEl.addEventListener('submit', async function (e) {
            e.preventDefault();
            e.stopImmediatePropagation();

            const name = this.parentName.value.trim();
            const rawPhone = this.parentPhone.value.trim();
            const cleanedPhone = validateAndFormatVNPhone(rawPhone);

            // Nếu sai định dạng hoặc chưa đủ 10 số -> báo lỗi ngay trong form, không cho xác nhận
            if (!cleanedPhone) {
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

            const submitBtn = this.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Đang gửi thông tin...';
            }

            const res = await sendToGoogleSheets({
                parentName: name || 'Phụ huynh qua Chatbox',
                parentPhone: cleanedPhone,
                program: 'Đăng ký tư vấn qua Chatbox',
                source: 'Chatbox Thầy Minh'
            });

            if (!res.ok) {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Gửi thông tin cho Thầy Minh';
                }
                let errEl = this.querySelector('.chat-phone-error');
                if (!errEl) {
                    errEl = document.createElement('p');
                    errEl.className = 'chat-phone-error text-[11px] font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-2 py-1 mt-1';
                    this.appendChild(errEl);
                }
                errEl.textContent = '⚠️ Mất kết nối mạng, chưa gửi được thông tin. Vui lòng thử lại hoặc nhắn Zalo 0903932858.';
                scrollToBottomChat();
                return;
            }

            if (this.parentElement) {
                this.parentElement.innerHTML = `
              <div class="text-emerald-800 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-xs space-y-1">
                <p class="font-bold"><i class="fa-solid fa-circle-check text-[#43A047] mr-1"></i> Đã xác nhận đăng ký học!</p>
                <p>Phụ huynh: <strong>${escapeHtml(name)}</strong> – SĐT: <strong>${escapeHtml(cleanedPhone)}</strong></p>
                <p class="text-[11px] text-emerald-700">Thầy Minh đã nhận được thông tin và sẽ nhắn Zalo gửi chi tiết lịch học cho Ba/Mẹ trong 5 phút ạ!</p>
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
            { action: 'faq_3', label: 'Kiểm tra năng lực đầu vào' },
            { action: 'faq_4', label: 'Lịch học & Lớp cuối tuần' },
            { action: 'show_all_10', label: 'Xem các câu hỏi thường gặp' }
        ]
    );
}

function resetChat() {
    initChat();
}

function showAllFaqMenu() {
    openChatbox();
    appendBotMessage(
        'Dưới đây là <strong>các câu hỏi Ba/Mẹ quan tâm nhất</strong> tại Trung Tâm ABC, Ba/Mẹ bấm chọn để xem giải đáp ngay nhé:',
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
            appendBotMessage('Ba/Mẹ để lại Tên và Số điện thoại/Zalo bên dưới để Thầy Minh gửi lịch học và tư vấn lộ trình phù hợp cho bé nhé!');
            appendInlineLeadForm('Đăng ký học');
            return;
        }

        const matchedFaq = faqKnowledgeBase.find(item => item.id === action);
        if (matchedFaq) {
            appendBotMessage(
                `${matchedFaq.answer}<br><br><span class="text-xs text-slate-500">Ba/Mẹ có thể để lại SĐT/Zalo bên dưới hoặc nhắn trực tiếp Zalo trung tâm để được tư vấn nhanh ạ!</span>`,
                [
                    { action: 'open_lead_form', label: 'Đăng ký học ngay' },
                    { action: 'show_all_10', label: 'Xem các câu hỏi thường gặp' }
                ]
            );
            if (action === 'faq_3') {
                appendInlineLeadForm(matchedFaq.shortLabel);
            }
        }
    }, 280);
}

function consultProgramFromTab(programLabel) {
    openChatbox();
    const safeLabel = escapeHtml(programLabel);
    appendUserMessage(`Tôi muốn đăng ký học lộ trình ${programLabel}`);
    setTimeout(() => {
        appendBotMessage(
            `Dạ vâng ạ! Chương trình <strong>${safeLabel}</strong> tại <strong>Trung Tâm ABC</strong> đang tuyển sinh khóa mới với sĩ số nhỏ 8–12 học viên/lớp. Ba/Mẹ để lại thông tin bên dưới để Thầy Minh gửi lịch học chi tiết và tư vấn lộ trình phù hợp cho bé nhé!`
        );
        appendInlineLeadForm(programLabel);
    }, 300);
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
          <p class="font-bold text-red-700 mb-1">⚠️ Số điện thoại "${escapeHtml(rawNumber)}" chưa hợp lệ!</p>
          <p>Ba/Mẹ vui lòng nhập đúng <strong>10 chữ số</strong> (bắt đầu bằng 03, 05, 07, 08 hoặc 09, ví dụ: <strong>0901234567</strong>) để Thầy Minh tư vấn chi tiết qua Zalo nhé!</p>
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
