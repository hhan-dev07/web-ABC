// Sources: docs/02_REQUIREMENTS.md#FR-016; docs/database/schema.md#9-bảng-site_settings
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_FACILITIES,
  DEFAULT_PAGE_INFO,
  DEFAULT_TESTIMONIALS,
  mergePageInfo,
  mergeProgramsData,
  mergeSocialProof,
  normalizeFaqList,
  rowsToSettingsMap,
  stripHtmlForEditor
} from '../src/shared/data/site-settings.data.js';

describe('mergePageInfo', () => {
  it('returns defaults for empty input and applies valid overrides', () => {
    assert.deepEqual(mergePageInfo({}), DEFAULT_PAGE_INFO);

    const merged = mergePageInfo({
      brandName: '  Trung Tâm ABC Mới  ',
      zaloUrl: 'https://zalo.me/0988777666',
      hotlineTel: '0988 777 666',
      heroStats: [{ value: '15.000+', label: 'Học viên' }]
    });

    assert.equal(merged.brandName, 'Trung Tâm ABC Mới');
    assert.equal(merged.zaloUrl, 'https://zalo.me/0988777666');
    assert.equal(merged.hotlineTel, '0988777666');
    assert.equal(merged.heroStats[0].value, '15.000+');
    assert.equal(merged.heroStats[1].value, DEFAULT_PAGE_INFO.heroStats[1].value);
  });

  it('blocks unsafe URL schemes and falls back to defaults', () => {
    const merged = mergePageInfo({
      zaloUrl: 'javascript:alert(1)',
      heroMainImage: 'javascript:alert(2)',
      chPlayUrl: 'data:text/html,evil'
    });

    assert.equal(merged.zaloUrl, DEFAULT_PAGE_INFO.zaloUrl);
    assert.equal(merged.heroMainImage, DEFAULT_PAGE_INFO.heroMainImage);
    assert.equal(merged.chPlayUrl, DEFAULT_PAGE_INFO.chPlayUrl);
  });
});

describe('mergeProgramsData', () => {
  it('merges top-level and sub-tab overrides while keeping untouched entries', () => {
    const merged = mergeProgramsData(undefined, {
      'van-hoa-6-9': {
        title: 'THCS Mới',
        outcomes: [' Mục tiêu 1 ', ''],
        image: 'javascript:alert(1)'
      },
      'nang-khieu-ic3:co-vua': {
        title: 'Cờ vua Nâng cao',
        image: 'https://example.com/chess.webp'
      }
    });

    assert.equal(merged['van-hoa-6-9'].title, 'THCS Mới');
    assert.deepEqual(merged['van-hoa-6-9'].outcomes, ['Mục tiêu 1']);
    assert.equal(merged['van-hoa-6-9'].image, 'images/THCS.jpg');
    assert.equal(merged['nang-khieu-ic3'].subPrograms['co-vua'].title, 'Cờ vua Nâng cao');
    assert.equal(merged['nang-khieu-ic3'].subPrograms['co-vua'].image, 'https://example.com/chess.webp');
    assert.equal(merged['luyen-chu'].title, 'Luyện Chữ Đẹp & Củng Cố Kiến Thức');
  });
});

describe('mergeSocialProof', () => {
  it('filters invalid facilities, computes testimonial initials, and falls back when empty', () => {
    const merged = mergeSocialProof({
      facilities: [
        { title: 'Phòng mới', desc: 'Rộng rãi', image: 'https://example.com/room.webp' },
        { title: 'Độc hại', desc: 'Bad', image: 'javascript:alert(1)' }
      ],
      testimonials: [
        { parentName: 'Chị Thanh Mai', quote: 'Rất hài lòng!', tag: 'Tiểu học' }
      ]
    });

    assert.equal(merged.facilities.length, 1);
    assert.equal(merged.facilities[0].title, 'Phòng mới');
    assert.equal(merged.testimonials.length, 1);
    assert.equal(merged.testimonials[0].initials, 'TM');

    const fallback = mergeSocialProof({ facilities: [], testimonials: [] });
    assert.equal(fallback.facilities.length, DEFAULT_FACILITIES.length);
    assert.equal(fallback.testimonials.length, DEFAULT_TESTIMONIALS.length);
  });
});

describe('FAQ and rows helpers', () => {
  it('normalizes custom FAQ list with plain text flag and keywords array', () => {
    const faqs = normalizeFaqList([
      {
        shortLabel: '1. Địa chỉ?',
        question: 'Trung tâm ở đâu?',
        answer: 'Dòng 1\nDòng 2',
        keywords: 'Địa chỉ, Bình Tân'
      }
    ]);

    assert.equal(faqs.length, 1);
    assert.equal(faqs[0].isPlainText, true);
    assert.deepEqual(faqs[0].keywords, ['địa chỉ', 'bình tân']);
  });

  it('strips simple HTML tags cleanly for editor textarea', () => {
    assert.equal(stripHtmlForEditor('Xin chào <strong>Ba/Mẹ</strong><br>Dòng 2'), 'Xin chào Ba/Mẹ\nDòng 2');
  });

  it('converts Supabase rows to a key/value settings map', () => {
    const map = rowsToSettingsMap([
      { key: 'page_info', value: { brandName: 'ABC' } },
      { key: 'chatbox_faq', value: [{ shortLabel: 'Q1' }] }
    ]);

    assert.equal(map.page_info.brandName, 'ABC');
    assert.equal(map.chatbox_faq.length, 1);
  });
});
