// Sources: docs/02_REQUIREMENTS.md#FR-015; docs/02_REQUIREMENTS.md#FR-005; docs/database/schema.md#8-bảng-announcements
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { normalizeAnnouncementRow } from '../src/shared/data/announcements.data.js';
import { parseTeacherHighlights } from '../src/shared/data/fallback-teachers.data.js';
import { faqKnowledgeBase } from '../src/shared/data/faq.data.js';
import { programData } from '../src/shared/data/programs.data.js';

describe('normalizeAnnouncementRow', () => {
  it('applies safe defaults and preserves valid anchor and https links', () => {
    const anchorItem = normalizeAnnouncementRow({
      id: 1,
      title: '  Ngày hội IC3  ',
      summary: 'Tóm tắt',
      content: 'Chi tiết',
      cta_link: '#dang-ky-form',
      image_url: 'https://example.com/banner.webp',
      is_active: false,
      sort_order: 0
    });

    assert.equal(anchorItem.badge, 'Sắp diễn ra');
    assert.equal(anchorItem.title, 'Ngày hội IC3');
    assert.equal(anchorItem.ctaLabel, 'Đăng ký tham gia ngay');
    assert.equal(anchorItem.ctaLink, '#dang-ky-form');
    assert.equal(anchorItem.imageUrl, 'https://example.com/banner.webp');
    assert.equal(anchorItem.isActive, false);
    assert.equal(anchorItem.sortOrder, 0);

    const httpsItem = normalizeAnnouncementRow({
      id: 2,
      cta_link: 'https://zalo.me/0903932858'
    });
    assert.equal(httpsItem.ctaLink, 'https://zalo.me/0903932858');
  });

  it('blocks dangerous URL schemes in ctaLink and imageUrl', () => {
    const item = normalizeAnnouncementRow({
      id: 3,
      cta_link: 'javascript:alert(1)',
      image_url: 'javascript:alert(2)'
    });

    assert.equal(item.ctaLink, '#dang-ky-form');
    assert.equal(item.imageUrl, '');
  });
});

describe('parseTeacherHighlights', () => {
  it('parses arrays, newline strings with blanks, and nullish values', () => {
    assert.deepEqual(
      parseTeacherHighlights([' 10 năm kinh nghiệm ', '', '   ', 'Giải Nhất']),
      ['10 năm kinh nghiệm', 'Giải Nhất']
    );
    assert.deepEqual(
      parseTeacherHighlights('Dòng 1\r\n\n  Dòng 2  \n'),
      ['Dòng 1', 'Dòng 2']
    );
    assert.deepEqual(parseTeacherHighlights(null), []);
    assert.deepEqual(parseTeacherHighlights(undefined), []);
  });
});

describe('faqKnowledgeBase (no tuition fees)', () => {
  it('contains 9 entries, omits faq_2, and does not expose fee figures', () => {
    assert.equal(faqKnowledgeBase.length, 9);
    assert.equal(faqKnowledgeBase.some((item) => item.id === 'faq_2'), false);
    const serialized = JSON.stringify(faqKnowledgeBase);
    assert.equal(serialized.includes('550.000'), false);
    assert.equal(serialized.includes('1.450.000'), false);
  });
});

describe('programData local THCS/THPT assets', () => {
  it('uses local THCS.jpg and THPT.jpg images', () => {
    assert.equal(programData['van-hoa-6-9'].image, 'images/THCS.jpg');
    assert.equal(programData['luyen-thi-thpt'].image, 'images/THPT.jpg');
  });
});
