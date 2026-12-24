// Sources: docs/02_REQUIREMENTS.md#AC-008; docs/02_REQUIREMENTS.md#FR-012
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LeadsAPI } from '../src/shared/api/leads.api.js';

describe('LeadsAPI.toCsv', () => {
  it('starts with UTF-8 BOM and proper Vietnamese header row for empty array', () => {
    const csv = LeadsAPI.toCsv([]);
    assert.ok(csv.startsWith('\uFEFF'));
    assert.equal(
      csv,
      '\uFEFFID,Họ tên phụ huynh,Số điện thoại,Chương trình quan tâm,Nguồn,Trạng thái,Ghi chú,Ngày đăng ký'
    );
  });

  it('preserves Vietnamese diacritics and escapes commas, double quotes, and newlines (RFC-4180)', () => {
    const csv = LeadsAPI.toCsv([
      {
        id: 'lead-1',
        parent_name: 'Nguyễn Thị "Lan Anh", TP.HCM',
        parent_phone: '0901234567',
        program: 'Luyện chữ đẹp, Toán tư duy',
        source: 'Chatbox Tư Vấn',
        status: 'new',
        note: 'Gọi lại sau 17h\nHỏi thêm lớp "Khuyến mãi"',
        created_at: '2026-12-23T08:00:00Z'
      }
    ]);

    assert.ok(csv.startsWith('\uFEFF'));
    const lines = csv.slice(1).split('\r\n');
    assert.equal(
      lines[0],
      'ID,Họ tên phụ huynh,Số điện thoại,Chương trình quan tâm,Nguồn,Trạng thái,Ghi chú,Ngày đăng ký'
    );
    assert.ok(lines[1].includes('"Nguyễn Thị ""Lan Anh"", TP.HCM"'));
    assert.ok(lines[1].includes('"Luyện chữ đẹp, Toán tư duy"'));
    assert.ok(csv.includes('"Gọi lại sau 17h\nHỏi thêm lớp ""Khuyến mãi"""'));
    assert.ok(csv.includes('Chatbox Tư Vấn'));
  });

  it('handles missing/null fields gracefully without rendering "null" or "undefined"', () => {
    const csv = LeadsAPI.toCsv([
      {
        id: 'lead-2',
        parent_name: 'Trần Văn Bình',
        parent_phone: null,
        program: undefined,
        source: '',
        status: 'contacted',
        note: null,
        created_at: '2026-12-23T09:00:00Z'
      }
    ]);

    const [, dataRow] = csv.slice(1).split('\r\n');
    assert.equal(dataRow, 'lead-2,Trần Văn Bình,,,,contacted,,2026-12-23T09:00:00Z');
  });

  it('neutralizes CSV formula injection payloads (=, +, -, @, leading \\t, leading \\r)', () => {
    const csv = LeadsAPI.toCsv([
      {
        id: 'lead-inj',
        parent_name: '=HYPERLINK("https://evil.example","Click")',
        parent_phone: '+123',
        program: '-123',
        source: '@SUM(A1)',
        status: '\tleading-tab',
        note: '\rleading-cr',
        created_at: '2026-12-23T10:00:00Z'
      }
    ]);

    const body = csv.slice(1).slice(csv.slice(1).indexOf('\r\n') + 2);
    assert.ok(body.includes('"\'=HYPERLINK(""https://evil.example"",""Click"")"'));
    assert.ok(body.includes(",'+123,"));
    assert.ok(body.includes(",'-123,"));
    assert.ok(body.includes(",'@SUM(A1),"));
    assert.ok(body.includes(",'\tleading-tab,"));
    assert.ok(body.includes('"\'\rleading-cr"'));
  });
});
