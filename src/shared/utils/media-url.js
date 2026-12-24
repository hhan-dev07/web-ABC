// Sources: docs/architecture/shared-core.md#4-srcsharedutils-hàm-thuần-dùng-chung; docs/03_DESIGN.md#DEC-004
import { escapeAttr } from './dom.js';

const YOUTUBE_REGEX = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
const DRIVE_REGEX = /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/;
const VIDEO_URL_REGEX = /\/video\/upload\/|\.(mp4|webm|ogg|mov)(\?.*)?$/i;

export function parseYouTubeId(url) {
  const match = String(url || '').trim().match(YOUTUBE_REGEX);
  return match ? match[1] : null;
}

export function parseDriveFileId(url) {
  const match = String(url || '').trim().match(DRIVE_REGEX);
  return match ? match[1] : null;
}

export function isVideoUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return false;
  return Boolean(parseYouTubeId(trimmed) || parseDriveFileId(trimmed) || VIDEO_URL_REGEX.test(trimmed));
}

/**
 * Validate media/link URLs to block `javascript:`, `vbscript:`, `data:`, and protocol-relative `//`.
 * Allows relative asset paths (`/`, `./`, `../`, `images/`, `video/`) and `http:`/`https:`.
 */
export function isSafeUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return false;

  // Reject dangerous schemes explicitly
  if (/^(javascript|vbscript|data):/i.test(trimmed)) return false;
  // Reject protocol-relative URLs
  if (trimmed.startsWith('//')) return false;

  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../') ||
    trimmed.startsWith('images/') ||
    trimmed.startsWith('video/')
  ) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Build safe HTML markup for news/event media (YouTube, Google Drive, video, or image).
 * Uses `data-fallback-src` instead of inline `onerror` to comply with strict XSS/CSP rules.
 */
export function buildNewsMediaHTML(mediaUrl, fallbackImg, title, isModal = false) {
  const rawUrl = String(mediaUrl || '').trim();
  const safeTitle = escapeAttr(title || 'Tin tức Trung Tâm ABC');
  const safeFallback = isSafeUrl(fallbackImg) ? String(fallbackImg).trim() : '';

  if (isSafeUrl(rawUrl)) {
    const ytId = parseYouTubeId(rawUrl);
    if (ytId) {
      return `<iframe src="https://www.youtube.com/embed/${escapeAttr(ytId)}" title="${safeTitle}" class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    }

    const driveId = parseDriveFileId(rawUrl);
    if (driveId) {
      return `<iframe src="https://drive.google.com/file/d/${escapeAttr(driveId)}/preview" title="${safeTitle}" class="w-full h-full border-0" allow="autoplay" loading="lazy"></iframe>`;
    }

    if (VIDEO_URL_REGEX.test(rawUrl)) {
      return `<video src="${escapeAttr(rawUrl)}" controls ${isModal ? 'autoplay' : ''} playsinline preload="metadata" class="w-full h-full object-cover bg-black"></video>`;
    }
  }

  const imgSrc = isSafeUrl(rawUrl) ? rawUrl : safeFallback;
  const hoverClass = isModal ? '' : 'group-hover:scale-105 transition-transform duration-500';
  const fallbackAttr = safeFallback ? ` data-fallback-src="${escapeAttr(safeFallback)}"` : '';
  return `<img src="${escapeAttr(imgSrc)}"${fallbackAttr} alt="${safeTitle}" class="w-full h-full object-cover ${hoverClass}" />`;
}
