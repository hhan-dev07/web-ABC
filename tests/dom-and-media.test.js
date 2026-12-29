// Sources: docs/02_REQUIREMENTS.md#FR-004; docs/02_REQUIREMENTS.md#FR-005; docs/02_REQUIREMENTS.md#AC-003
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isMissingColumnError,
  isMissingTableError,
  unavailableResult
} from '../src/shared/api/supabase.client.js';
import { escapeHtml, escapeAttr } from '../src/shared/utils/dom.js';
import {
  parseYouTubeId,
  parseDriveFileId,
  isVideoUrl,
  isSafeUrl,
  buildNewsMediaHTML
} from '../src/shared/utils/media-url.js';

describe('escapeHtml and escapeAttr', () => {
  it('escapes HTML special characters and script tags', () => {
    assert.equal(
      escapeHtml('<script>alert("xss" & \'1\')</script>'),
      '&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;1&#39;)&lt;/script&gt;'
    );
  });

  it('handles null and undefined safely', () => {
    assert.equal(escapeHtml(null), '');
    assert.equal(escapeHtml(undefined), '');
    assert.equal(escapeAttr(null), '');
    assert.equal(escapeAttr(undefined), '');
  });

  it('escapeAttr additionally escapes backticks', () => {
    assert.equal(
      escapeAttr('a`b"c\'d<e>f&g'),
      'a&#96;b&quot;c&#39;d&lt;e&gt;f&amp;g'
    );
  });
});

describe('media-url parsers and validators', () => {
  it('parses YouTube IDs from watch, embed, shorts, and youtu.be URLs', () => {
    assert.equal(parseYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
    assert.equal(parseYouTubeId('https://youtu.be/dQw4w9WgXcQ?t=10'), 'dQw4w9WgXcQ');
    assert.equal(parseYouTubeId('https://www.youtube.com/embed/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
    assert.equal(parseYouTubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
    assert.equal(parseYouTubeId('https://example.com/video.mp4'), null);
  });

  it('parses Google Drive file IDs', () => {
    assert.equal(
      parseDriveFileId('https://drive.google.com/file/d/1AbCdEf_123456-xyz/view?usp=sharing'),
      '1AbCdEf_123456-xyz'
    );
    assert.equal(parseDriveFileId('https://example.com/file/123'), null);
  });

  it('detects video URLs accurately', () => {
    assert.equal(isVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), true);
    assert.equal(isVideoUrl('https://drive.google.com/file/d/1AbCdEf_123456/view'), true);
    assert.equal(isVideoUrl('https://res.cloudinary.com/demo/video/upload/v1/clip'), true);
    assert.equal(isVideoUrl('video/ao-thuat.mp4'), true);
    assert.equal(isVideoUrl('https://example.com/clip.webm?v=1'), true);
    assert.equal(isVideoUrl('images/logo.jpg'), false);
    assert.equal(isVideoUrl(''), false);
  });

  it('blocks dangerous URL schemes and protocol-relative URLs', () => {
    assert.equal(isSafeUrl('javascript:alert(1)'), false);
    assert.equal(isSafeUrl('JAVASCRIPT:alert(1)'), false);
    assert.equal(isSafeUrl('vbscript:msgbox(1)'), false);
    assert.equal(isSafeUrl('data:text/html,<script>alert(1)</script>'), false);
    assert.equal(isSafeUrl('//evil.example/payload.js'), false);
    assert.equal(isSafeUrl(''), false);
    assert.equal(isSafeUrl(null), false);
  });

  it('allows http, https, and safe relative asset URLs', () => {
    assert.equal(isSafeUrl('https://example.com/image.webp'), true);
    assert.equal(isSafeUrl('http://example.com/image.png'), true);
    assert.equal(isSafeUrl('images/foo.jpg'), true);
    assert.equal(isSafeUrl('/assets/a.png'), true);
    assert.equal(isSafeUrl('./images/bar.png'), true);
    assert.equal(isSafeUrl('video/ao-thuat.mp4'), true);
  });
});

describe('buildNewsMediaHTML', () => {
  it('renders image without inline onerror and uses data-fallback-src with escaped title and src', () => {
    const html = buildNewsMediaHTML(
      'https://example.com/photo.jpg?a=1&b="2"',
      'images/fallback.jpg',
      'Sự kiện "Hè" <script>alert(1)</script>'
    );

    assert.equal(/onerror\s*=/i.test(html), false);
    assert.ok(html.includes('data-fallback-src="images/fallback.jpg"'));
    assert.ok(html.includes('src="https://example.com/photo.jpg?a=1&amp;b=&quot;2&quot;"'));
    assert.ok(html.includes('alt="Sự kiện &quot;Hè&quot; &lt;script&gt;alert(1)&lt;/script&gt;"'));
  });

  it('falls back to safeFallback when mediaUrl uses a blocked scheme', () => {
    const html = buildNewsMediaHTML('javascript:alert(1)', 'images/logo.jpg', 'Test');
    assert.equal(/javascript:/i.test(html), false);
    assert.equal(/onerror\s*=/i.test(html), false);
    assert.ok(html.includes('src="images/logo.jpg"'));
    assert.ok(html.includes('data-fallback-src="images/logo.jpg"'));
  });

  it('renders YouTube embed iframe for valid YouTube URL', () => {
    const html = buildNewsMediaHTML(
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'images/logo.jpg',
      'Video "ABC"'
    );
    assert.ok(html.startsWith('<iframe '));
    assert.ok(html.includes('src="https://www.youtube.com/embed/dQw4w9WgXcQ"'));
    assert.ok(html.includes('title="Video &quot;ABC&quot;"'));
    assert.equal(/onerror\s*=/i.test(html), false);
  });

  it('renders video element for MP4 URL with autoplay only in modal mode', () => {
    const cardHtml = buildNewsMediaHTML('video/ao-thuat.mp4', 'images/logo.jpg', 'Ảo thuật', false);
    const modalHtml = buildNewsMediaHTML('video/ao-thuat.mp4', 'images/logo.jpg', 'Ảo thuật', true);
    assert.ok(cardHtml.startsWith('<video '));
    assert.equal(cardHtml.includes('autoplay'), false);
    assert.equal(modalHtml.includes('autoplay'), true);
    assert.equal(/onerror\s*=/i.test(cardHtml), false);
  });
});

describe('supabase error helpers', () => {
  it('detects missing column errors by Postgres code or message', () => {
    assert.equal(isMissingColumnError(null), false);
    assert.equal(isMissingColumnError({ code: '42703' }), true);
    assert.equal(isMissingColumnError({ message: 'column news_posts.status does not exist' }), true);
    assert.equal(isMissingColumnError({ code: '23505', message: 'duplicate key' }), false);
  });

  it('detects missing table errors by code or schema cache message', () => {
    assert.equal(isMissingTableError(null), false);
    assert.equal(isMissingTableError({ code: '42P01' }), true);
    assert.equal(isMissingTableError({ code: 'PGRST205' }), true);
    assert.equal(isMissingTableError({ message: "Could not find the table 'public.top_students' in the schema cache" }), true);
    assert.equal(isMissingTableError({ code: '42501', message: 'permission denied' }), false);
  });

  it('builds unavailableResult with optional extra fields', () => {
    const res = unavailableResult({ count: 0 });
    assert.equal(res.data, null);
    assert.equal(res.count, 0);
    assert.ok(res.error instanceof Error);
  });
});
