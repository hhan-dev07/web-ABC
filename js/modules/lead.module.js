// Phone validation and Google Sheets lead submission helpers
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

let lastLeadSubmitAt = 0;
let lastLeadPhone = '';
const LEAD_COOLDOWN_MS = 25000;

async function sendToGoogleSheets(payload) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        console.warn('Thiết bị đang ngoại tuyến, không thể gửi dữ liệu lên Google Sheets.');
        return { ok: false, error: new Error('Thiết bị đang mất kết nối Internet.') };
    }

    const now = Date.now();
    const phoneKey = String(payload?.parentPhone || '').trim();
    if (phoneKey && phoneKey === lastLeadPhone && (now - lastLeadSubmitAt) < LEAD_COOLDOWN_MS) {
        return { ok: true, error: null, deduplicated: true };
    }

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify(payload)
        });
        lastLeadSubmitAt = now;
        lastLeadPhone = phoneKey;
        return { ok: true, error: null };
    } catch (err) {
        console.error("Lỗi gửi dữ liệu lên Google Sheets:", err);
        return { ok: false, error: err };
    }
}

