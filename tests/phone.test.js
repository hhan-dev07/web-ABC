// Sources: docs/02_REQUIREMENTS.md#AC-005; docs/02_REQUIREMENTS.md#FR-006
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeVNPhone } from '../src/shared/utils/phone.js';

describe('normalizeVNPhone', () => {
  it('accepts standard 10-digit Vietnamese mobile numbers', () => {
    assert.equal(normalizeVNPhone('0901234567'), '0901234567');
    assert.equal(normalizeVNPhone('0321234567'), '0321234567');
    assert.equal(normalizeVNPhone('0561234567'), '0561234567');
    assert.equal(normalizeVNPhone('0701234567'), '0701234567');
    assert.equal(normalizeVNPhone('0811234567'), '0811234567');
  });

  it('normalizes +84 and 11-digit 84 prefixes', () => {
    assert.equal(normalizeVNPhone('+84901234567'), '0901234567');
    assert.equal(normalizeVNPhone('84901234567'), '0901234567');
    assert.equal(normalizeVNPhone('+84 90 123 4567'), '0901234567');
    assert.equal(normalizeVNPhone('84.901.234.567'), '0901234567');
  });

  it('auto-prefixes 9-digit mobile numbers with 0', () => {
    assert.equal(normalizeVNPhone('901234567'), '0901234567');
    assert.equal(normalizeVNPhone('391234567'), '0391234567');
    assert.equal(normalizeVNPhone('551234567'), '0551234567');
    assert.equal(normalizeVNPhone('781234567'), '0781234567');
    assert.equal(normalizeVNPhone('891234567'), '0891234567');
  });

  it('strips whitespace, dots, and dashes', () => {
    assert.equal(normalizeVNPhone('  090 123 4567  '), '0901234567');
    assert.equal(normalizeVNPhone('090.123.4567'), '0901234567');
    assert.equal(normalizeVNPhone('090-123-4567'), '0901234567');
    assert.equal(normalizeVNPhone('090 123.45-67'), '0901234567');
  });

  it('rejects invalid mobile prefixes', () => {
    assert.equal(normalizeVNPhone('0123456789'), null);
    assert.equal(normalizeVNPhone('0201234567'), null);
    assert.equal(normalizeVNPhone('0401234567'), null);
    assert.equal(normalizeVNPhone('0601234567'), null);
    assert.equal(normalizeVNPhone('123456789'), null);
    assert.equal(normalizeVNPhone('+84201234567'), null);
  });

  it('rejects short, long, non-numeric, empty, null, and undefined inputs', () => {
    assert.equal(normalizeVNPhone('12345'), null);
    assert.equal(normalizeVNPhone('09012345'), null);
    assert.equal(normalizeVNPhone('09012345678'), null);
    assert.equal(normalizeVNPhone('8490123456'), null);
    assert.equal(normalizeVNPhone('09012abc67'), null);
    assert.equal(normalizeVNPhone('abcdefghij'), null);
    assert.equal(normalizeVNPhone(''), null);
    assert.equal(normalizeVNPhone('   '), null);
    assert.equal(normalizeVNPhone(null), null);
    assert.equal(normalizeVNPhone(undefined), null);
  });
});
