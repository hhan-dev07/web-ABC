// Sources: docs/02_REQUIREMENTS.md#FR-014; docs/database/schema.md#7-bảng-top_students
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_STUDENT_FALLBACK_IMG,
  defaultTopStudents,
  normalizeStudentRow,
  topStudentLevelMeta
} from '../src/shared/data/fallback-students.data.js';
import { isSafeUrl } from '../src/shared/utils/media-url.js';

describe('defaultTopStudents', () => {
  it('provides 3 sample entries covering tieu-hoc, thcs, and thpt with safe images', () => {
    assert.equal(defaultTopStudents.length, 3);
    const levels = new Set(defaultTopStudents.map((s) => s.level));
    assert.deepEqual([...levels].sort(), ['thcs', 'thpt', 'tieu-hoc']);

    for (const student of defaultTopStudents) {
      assert.ok(Object.hasOwn(topStudentLevelMeta, student.level));
      assert.ok(student.name.trim().length > 0);
      assert.ok(student.school.trim().length > 0);
      assert.ok(student.score.trim().length > 0);
      assert.ok(student.scoreLabel.trim().length > 0);
      assert.equal(isSafeUrl(student.image), true);
      assert.equal(isSafeUrl(student.fallbackImg), true);
    }
  });
});

describe('normalizeStudentRow', () => {
  it('maps a valid Supabase row into the UI view-model', () => {
    const normalized = normalizeStudentRow({
      id: 42,
      level: 'thcs',
      name: '  Trần Minh Anh  ',
      school: 'THCS Bình Tân',
      score: '9.8',
      score_label: 'Toán HK2',
      achievement: 'Giải Nhất cấp Quận',
      image_url: 'https://example.com/student.webp'
    });

    assert.deepEqual(normalized, {
      id: 'hs-db-42',
      level: 'thcs',
      name: 'Trần Minh Anh',
      school: 'THCS Bình Tân',
      score: '9.8',
      scoreLabel: 'Toán HK2',
      achievement: 'Giải Nhất cấp Quận',
      image: 'https://example.com/student.webp',
      fallbackImg: DEFAULT_STUDENT_FALLBACK_IMG
    });
  });

  it('falls back to tieu-hoc for unknown level values and empty achievement', () => {
    const normalized = normalizeStudentRow({
      id: 7,
      level: 'dai-hoc',
      name: 'Bé A',
      school: 'Trường ABC',
      score: '10',
      score_label: 'Tin học'
    });

    assert.equal(normalized.level, 'tieu-hoc');
    assert.equal(normalized.achievement, '');
    assert.equal(normalized.image, DEFAULT_STUDENT_FALLBACK_IMG);
  });

  it('blocks unsafe image URL schemes and replaces with fallback image', () => {
    const normalized = normalizeStudentRow({
      id: 9,
      level: 'thpt',
      name: 'Học sinh X',
      school: 'THPT X',
      score: '9.5',
      score_label: 'Anh',
      image_url: 'javascript:alert(1)'
    });

    assert.equal(normalized.image, DEFAULT_STUDENT_FALLBACK_IMG);
  });
});
