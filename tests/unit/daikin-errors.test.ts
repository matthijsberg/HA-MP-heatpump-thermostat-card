import { describe, expect, it } from 'vitest';
import {
  decodeP1P2Error,
  lookupDaikinError,
  parseP1P2Byte,
  parsePreDecodedError,
} from '../../src/daikin-p1p2-errors';

describe('daikin-p1p2-errors library', () => {
  describe('parseP1P2Byte (explicit radix, never guesses bare digits)', () => {
    it('parses 0x-prefixed strings strictly as hex regardless of radix option', () => {
      expect(parseP1P2Byte('0x00', 'dec')).toBe(0);
      expect(parseP1P2Byte('0xCB', 'dec')).toBe(0xcb);
      expect(parseP1P2Byte('0x20', 'dec')).toBe(0x20);
      expect(parseP1P2Byte('0x20', 'hex')).toBe(32);
    });

    it('parses bare digit strings strictly according to explicit radix', () => {
      expect(parseP1P2Byte('20', 'hex')).toBe(32);
      expect(parseP1P2Byte('20', 'dec')).toBe(20);
      expect(parseP1P2Byte('32', 'dec')).toBe(32);
      expect(parseP1P2Byte('32', 'hex')).toBe(50);
      expect(parseP1P2Byte('203', 'dec')).toBe(203);
      expect(parseP1P2Byte('203', 'hex')).toBeNull(); // 0x203 > 255
    });

    it('validates integer bounds and rejects unknown/unavailable/malformed strings', () => {
      expect(parseP1P2Byte(0, 'hex')).toBe(0);
      expect(parseP1P2Byte(255, 'dec')).toBe(255);
      expect(parseP1P2Byte(-1, 'dec')).toBeNull();
      expect(parseP1P2Byte(256, 'dec')).toBeNull();
      expect(parseP1P2Byte(12.5, 'dec')).toBeNull();
      expect(parseP1P2Byte('unknown', 'hex')).toBeNull();
      expect(parseP1P2Byte('unavailable', 'hex')).toBeNull();
      expect(parseP1P2Byte('', 'hex')).toBeNull();
      expect(parseP1P2Byte(null, 'hex')).toBeNull();
      expect(parseP1P2Byte(undefined, 'hex')).toBeNull();
      expect(parseP1P2Byte('GG', 'hex')).toBeNull();
    });
  });

  describe('decodeP1P2Error (real captured P1P2MQTT fixtures & incomplete bytes)', () => {
    it('decodes nominal 0x00 as inactive', () => {
      expect(
        decodeP1P2Error({ code1: '0x00', code2: '0x00', subcode: '0x00', radix: 'hex', locale: 'nl' }),
      ).toEqual({ active: false });
    });

    it('returns null when code1 is unavailable', () => {
      expect(
        decodeP1P2Error({ code1: 'unavailable', code2: '0xCB', subcode: '0x20', radix: 'hex', locale: 'nl' }),
      ).toBeNull();
    });

    it('decodes real 7H-08 error (0x01, 0xCB, 0x20) across all 4 locales', () => {
      const nl = decodeP1P2Error({ code1: '0x01', code2: '0xCB', subcode: '0x20', radix: 'hex', locale: 'nl' });
      expect(nl).toMatchObject({ active: true, severity: 'error', code: '7H-08', known: true });
      if (nl && nl.active) expect(nl.title).toContain('Debietstoring');

      const en = decodeP1P2Error({ code1: '0x01', code2: '0xCB', subcode: '0x20', radix: 'hex', locale: 'en' });
      expect(en).toMatchObject({ active: true, severity: 'error', code: '7H-08', known: true });
      if (en && en.active) expect(en.title).toContain('Pump');

      const de = decodeP1P2Error({ code1: '1', code2: '203', subcode: '32', radix: 'dec', locale: 'de' });
      expect(de).toMatchObject({ active: true, severity: 'error', code: '7H-08', known: true });
      if (de && de.active) expect(de.title).toContain('Pumpenfehler');

      const fr = decodeP1P2Error({ code1: '0x01', code2: '0xCB', subcode: '0x20', radix: 'hex', locale: 'fr' });
      expect(fr).toMatchObject({ active: true, severity: 'error', code: '7H-08', known: true });
      if (fr && fr.active) expect(fr.title).toContain('pompe');
    });

    it('decodes U4-00 warning (0x02, 0x94, 0x00) and 89-01 protection (0x08, 0xB9, 0x04)', () => {
      const warn = decodeP1P2Error({ code1: '0x02', code2: '0x94', subcode: '0x00', radix: 'hex', locale: 'nl' });
      expect(warn).toMatchObject({ active: true, severity: 'warning', code: 'U4-00', known: true });

      const prot = decodeP1P2Error({ code1: '0x08', code2: '0xB9', subcode: '0x04', radix: 'hex', locale: 'en' });
      expect(prot).toMatchObject({ active: true, severity: 'protection', code: '89-01', known: true });
    });

    it('handles incomplete bytes cleanly without coercing null to 0', () => {
      const missingCode2 = decodeP1P2Error({
        code1: '0x01',
        code2: 'unavailable',
        subcode: '0x20',
        radix: 'hex',
        locale: 'nl',
      });
      expect(missingCode2).toMatchObject({
        active: true,
        severity: 'error',
        code: 'UNKNOWN',
        known: false,
      });

      const missingSub = decodeP1P2Error({
        code1: '0x01',
        code2: '0xCB',
        subcode: 'unknown',
        radix: 'hex',
        locale: 'nl',
      });
      expect(missingSub).toMatchObject({
        active: true,
        severity: 'error',
        code: '7H', // NEVER fabricates '7H-00'!
        known: true, // matches '7H-*' family wildcard
      });
    });

    it('falls back cleanly on unmapped high nibbles (0, 13-15)', () => {
      const res = decodeP1P2Error({ code1: '0x01', code2: '0xF2', subcode: '0x00', radix: 'hex', locale: 'en' });
      expect(res).toMatchObject({ active: true, severity: 'error', code: '0xF2', known: false });
    });
  });

  describe('parsePreDecodedError (OK / 00 sentinel rejection)', () => {
    it('rejects inactive sentinels including OK, ok, on, no, 00, 00-00, unavailable', () => {
      for (const val of ['', 'OK', 'ok', ' OK ', 'on', 'off', 'no', 'NA', 'none', '0', '00', '00-00', 'unavailable', null, undefined]) {
        expect(parsePreDecodedError(val, 'nl', 'daikin_p1p2')).toEqual({ active: false });
        expect(parsePreDecodedError(val, 'nl', 'generic')).toEqual({ active: false });
      }
    });

    it('decodes valid MMI codes under daikin_p1p2 and derives default severity for warnings', () => {
      expect(parsePreDecodedError('7H-08', 'nl', 'daikin_p1p2')).toMatchObject({
        active: true,
        severity: 'error',
        code: '7H-08',
        known: true,
      });
      expect(parsePreDecodedError('u4-00', 'en', 'daikin_p1p2')).toMatchObject({
        active: true,
        severity: 'warning',
        code: 'U4-00',
        known: true,
      });
    });

    it('displays raw token under generic profile without Daikin lookup', () => {
      const res = parsePreDecodedError('ERR_FLOW', 'en', 'generic');
      expect(res).toEqual({
        active: true,
        severity: 'error',
        code: 'ERR_FLOW',
        title: 'ERR_FLOW',
        cause: '',
        known: false,
      });
    });

    it('supports wildcard family lookup directly', () => {
      const res = lookupDaikinError('7H-99', 'nl');
      expect(res).toMatchObject({ active: true, code: '7H-99', known: true });
      expect(res.title).toBe('Debietstoring');
    });
  });
});
