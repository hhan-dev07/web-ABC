// Sources: docs/architecture/shared-core.md#4-srcsharedutils-hàm-thuần-dùng-chung
export function detectDeviceOS() {
  if (typeof navigator === 'undefined') {
    return {
      os: 'other',
      label: 'Thiết bị khác',
      iconClass: 'fa-solid fa-mobile-screen-button',
      badgeText: 'Chọn nền tảng phù hợp bên dưới'
    };
  }

  const win = typeof window !== 'undefined' ? window : {};
  const ua = navigator.userAgent || navigator.vendor || win.opera || '';
  const platform = navigator.platform || '';

  if (/android/i.test(ua)) {
    return {
      os: 'android',
      label: 'Android',
      iconClass: 'fa-brands fa-google-play',
      badgeText: 'Phát hiện thiết bị Android — Ưu tiên Google Play'
    };
  }

  const isIOS = /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS) {
    return {
      os: 'ios',
      label: 'iOS / iPadOS',
      iconClass: 'fa-brands fa-apple',
      badgeText: 'Phát hiện iPhone / iPad — Ưu tiên App Store'
    };
  }

  if (/Win/i.test(platform) || /Windows/i.test(ua)) {
    return {
      os: 'windows',
      label: 'Windows',
      iconClass: 'fa-brands fa-windows',
      badgeText: 'Đang dùng Windows — Chọn bản cài cho điện thoại/máy tính bảng của bé'
    };
  }

  return {
    os: 'other',
    label: 'Thiết bị khác',
    iconClass: 'fa-solid fa-mobile-screen-button',
    badgeText: 'Chọn nền tảng phù hợp bên dưới'
  };
}
