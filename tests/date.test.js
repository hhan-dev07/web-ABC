// Sources: docs/02_REQUIREMENTS.md#AC-004; docs/02_REQUIREMENTS.md#FR-004
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatNewsDate, formatEventDateTime, getEventBadge } from '../src/shared/utils/date.js';

describe('formatNewsDate', () => {
  it('formats valid ISO strings as DD/MM/YYYY', () => {
    const sample = new Date(2026, 0, 5, 9, 30);
    assert.equal(formatNewsDate(sample.toISOString()), '05/01/2026');
  });

  it('returns fallback text for missing or invalid dates', () => {
    assert.equal(formatNewsDate(''), 'Mới cập nhật');
    assert.equal(formatNewsDate(null), 'Mới cập nhật');
    assert.equal(formatNewsDate(undefined), 'Mới cập nhật');
    assert.equal(formatNewsDate('not-a-date'), 'Mới cập nhật');
  });
});

describe('formatEventDateTime', () => {
  it('formats valid ISO strings as HH:MM - DD/MM/YYYY', () => {
    const sample = new Date(2026, 11, 25, 8, 5);
    assert.equal(formatEventDateTime(sample.toISOString()), '08:05 - 25/12/2026');
  });

  it('returns empty string for missing or invalid dates', () => {
    assert.equal(formatEventDateTime(''), '');
    assert.equal(formatEventDateTime(null), '');
    assert.equal(formatEventDateTime(undefined), '');
    assert.equal(formatEventDateTime('invalid'), '');
  });
});

describe('getEventBadge', () => {
  const fixedNow = new Date('2026-06-15T12:00:00Z');

  it('returns null for null/undefined or draft posts', () => {
    assert.equal(getEventBadge(null, fixedNow), null);
    assert.equal(getEventBadge(undefined, fixedNow), null);
    assert.equal(getEventBadge({ status: 'draft', event_date: '2026-12-01T10:00:00Z' }, fixedNow), null);
  });

  it('returns "Đã kết thúc" for ended status regardless of future date', () => {
    const badge = getEventBadge({ status: 'ended', event_date: '2027-01-01T10:00:00Z' }, fixedNow);
    assert.ok(badge);
    assert.equal(badge.key, 'ended');
    assert.equal(badge.label, 'Đã kết thúc');
  });

  it('returns "Đã kết thúc" for published event with past event_date', () => {
    const badge = getEventBadge({ status: 'published', event_date: '2026-06-15T11:59:59Z' }, fixedNow);
    assert.ok(badge);
    assert.equal(badge.key, 'ended');
    assert.equal(badge.label, 'Đã kết thúc');
  });

  it('returns "Sắp diễn ra" for published event with future or equal event_date', () => {
    const futureBadge = getEventBadge({ status: 'published', event_date: '2026-06-15T12:00:01Z' }, fixedNow);
    assert.ok(futureBadge);
    assert.equal(futureBadge.key, 'upcoming');
    assert.equal(futureBadge.label, 'Sắp diễn ra');

    const exactNowBadge = getEventBadge({ status: 'published', event_date: '2026-06-15T12:00:00Z' }, fixedNow);
    assert.ok(exactNowBadge);
    assert.equal(exactNowBadge.key, 'upcoming');
    assert.equal(exactNowBadge.label, 'Sắp diễn ra');
  });

  it('supports string timestamp for deterministic now parameter', () => {
    const badge = getEventBadge(
      { status: 'published', event_date: '2026-06-16T00:00:00Z' },
      '2026-06-15T12:00:00Z'
    );
    assert.equal(badge?.label, 'Sắp diễn ra');
  });

  it('returns null when event_date is missing or invalid on published post', () => {
    assert.equal(getEventBadge({ status: 'published' }, fixedNow), null);
    assert.equal(getEventBadge({ status: 'published', event_date: '' }, fixedNow), null);
    assert.equal(getEventBadge({ status: 'published', event_date: 'not-a-date' }, fixedNow), null);
  });
});
