import nlTable from './locales/nl.json';
import enTable from './locales/en.json';
import deTable from './locales/de.json';
import frTable from './locales/fr.json';

export type DaikinLocale = 'nl' | 'en' | 'de' | 'fr';
export type DaikinSeverity = 'error' | 'warning' | 'protection';
export type P1P2Radix = 'hex' | 'dec';

export interface DaikinErrorEntry {
  title: string;
  cause: string;
}

export interface DecodedDaikinError {
  active: true;
  severity: DaikinSeverity;
  code: string;
  title: string;
  cause: string;
  known: boolean;
}

export interface InactiveDaikinError {
  active: false;
}

export type DaikinErrorLookupResult = DecodedDaikinError | InactiveDaikinError;

const TABLES: ReadonlyMap<DaikinLocale, Readonly<Record<string, DaikinErrorEntry>>> = new Map([
  ['nl', nlTable as Record<string, DaikinErrorEntry>],
  ['en', enTable as Record<string, DaikinErrorEntry>],
  ['de', deTable as Record<string, DaikinErrorEntry>],
  ['fr', frTable as Record<string, DaikinErrorEntry>],
]);

// Known default severities for pre-decoded MMI codes when no raw code1 byte is present
const DEFAULT_CODE_SEVERITY: ReadonlyMap<string, DaikinSeverity> = new Map([
  ['U4-00', 'warning'],
  ['U2-00', 'warning'],
  ['U2-01', 'warning'],
  ['AH-00', 'warning'],
  ['AJ-03', 'warning'],
  ['89-01', 'protection'],
  ['89-02', 'protection'],
  ['89-03', 'protection'],
]);

// Verified against Arnold Niessen P1P2MQTT Daikin Altherma P1/P2 bus protocol mapping
const HIGH_NIBBLE_MAP: ReadonlyMap<number, string> = new Map([
  [1, 'A'],
  [2, 'C'],
  [3, 'E'],
  [4, 'H'],
  [5, 'F'],
  [6, 'J'],
  [7, 'L'],
  [8, 'P'],
  [9, 'U'],
  [10, '9'],
  [11, '8'],
  [12, '7'],
]);

const LOW_NIBBLE_MAP: ReadonlyMap<number, string> = new Map([
  [0, '0'],
  [1, '1'],
  [2, '2'],
  [3, '3'],
  [4, '4'],
  [5, '5'],
  [6, '6'],
  [7, '7'],
  [8, '8'],
  [9, '9'],
  [10, 'A'],
  [11, 'H'],
  [12, 'C'],
  [13, 'J'],
  [14, 'E'],
  [15, 'F'],
]);

const INACTIVE_SENTINELS = new Set([
  '',
  'OK',
  'ON',
  'OFF',
  'NO',
  'NA',
  'N/A',
  'NONE',
  '0',
  '00',
  '00-00',
  'UNKNOWN',
  'UNAVAILABLE',
  'NULL',
]);

// Daikin MMI error code alphabet derived directly from HIGH_NIBBLE_MAP + LOW_NIBBLE_MAP
const DAIKIN_MMI_REGEX = /^[ACEHFJLPU987][0-9AHCJEF](-\d{2})?$/;

function getLocaleTable(locale: DaikinLocale): Readonly<Record<string, DaikinErrorEntry>> {
  return TABLES.get(locale) ?? (enTable as Record<string, DaikinErrorEntry>);
}

function getUnknownEntry(table: Readonly<Record<string, DaikinErrorEntry>>): DaikinErrorEntry {
  return Object.prototype.hasOwnProperty.call(table, '_unknown')
    ? table._unknown!
    : { title: 'Unknown fault', cause: 'Check Daikin MMI controller.' };
}

/**
 * Strictly parse a P1P2 byte (0..255) with explicit radix — never guesses bare digits.
 * Returns null for missing/malformed/out-of-range inputs (distinct from explicit 0 / 0x00).
 */
export function parseP1P2Byte(
  input: number | string | null | undefined,
  radix: P1P2Radix,
): number | null {
  if (input === null || input === undefined) return null;

  if (typeof input === 'number') {
    if (!Number.isInteger(input) || input < 0 || input > 255) return null;
    return input;
  }

  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (lower === 'unknown' || lower === 'unavailable' || lower === 'none' || lower === 'null') {
    return null;
  }

  let parsed: number;
  if (/^0x[0-9a-f]+$/i.test(trimmed)) {
    parsed = Number.parseInt(trimmed.slice(2), 16);
  } else if (radix === 'hex') {
    if (!/^[0-9a-f]+$/i.test(trimmed)) return null;
    parsed = Number.parseInt(trimmed, 16);
  } else {
    if (!/^\d+$/.test(trimmed)) return null;
    parsed = Number.parseInt(trimmed, 10);
  }

  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 255) return null;
  return parsed;
}

export function mapSeverityByte(code1: number): DaikinSeverity {
  if (code1 === 0x01) return 'error';
  if (code1 === 0x02) return 'warning';
  if (code1 === 0x08) return 'protection';
  return 'error';
}

export function lookupDaikinError(
  mmiCode: string,
  locale: DaikinLocale = 'en',
  severity?: DaikinSeverity,
): DecodedDaikinError {
  const table = getLocaleTable(locale);
  const unknown = getUnknownEntry(table);
  const code = mmiCode.trim().toUpperCase();

  let entry: DaikinErrorEntry | undefined;
  let known = false;

  if (Object.prototype.hasOwnProperty.call(table, code) && code !== '_unknown') {
    entry = table[code];
    known = true;
  } else {
    const family = `${code.slice(0, 2)}-*`;
    if (code.length >= 2 && Object.prototype.hasOwnProperty.call(table, family)) {
      entry = table[family];
      known = true;
    }
  }

  const resolvedSeverity = severity ?? DEFAULT_CODE_SEVERITY.get(code) ?? 'error';
  const finalEntry = entry ?? unknown;

  return {
    active: true,
    severity: resolvedSeverity,
    code,
    title: finalEntry.title,
    cause: finalEntry.cause,
    known,
  };
}

export interface DecodeP1P2Options {
  code1: number | string | null | undefined;
  code2: number | string | null | undefined;
  subcode: number | string | null | undefined;
  radix: P1P2Radix;
  locale?: DaikinLocale;
}

/**
 * Decode raw P1P2 error bytes (`ErrorCode1`, `ErrorCode2`, `ErrorSubCode`).
 * Returns null if `code1` is unavailable/malformed, `{ active: false }` if `code1 === 0`,
 * or a `DecodedDaikinError` with graceful incomplete-byte handling (never coerces null -> 0).
 */
export function decodeP1P2Error(opts: DecodeP1P2Options): DaikinErrorLookupResult | null {
  const locale: DaikinLocale = opts.locale ?? 'en';
  const b1 = parseP1P2Byte(opts.code1, opts.radix);
  if (b1 === null) return null;
  if (b1 === 0) return { active: false };

  const severity = mapSeverityByte(b1);
  const table = getLocaleTable(locale);
  const unknown = getUnknownEntry(table);

  const b2 = parseP1P2Byte(opts.code2, opts.radix);
  if (b2 === null) {
    return {
      active: true,
      severity,
      code: 'UNKNOWN',
      title: unknown.title,
      cause: unknown.cause,
      known: false,
    };
  }

  const hi = (b2 >> 4) & 0x0f;
  const lo = b2 & 0x0f;
  const c1 = HIGH_NIBBLE_MAP.get(hi);
  const c2 = LOW_NIBBLE_MAP.get(lo);

  if (!c1 || !c2) {
    const rawHex = `0x${b2.toString(16).toUpperCase().padStart(2, '0')}`;
    return {
      active: true,
      severity,
      code: rawHex,
      title: unknown.title,
      cause: unknown.cause,
      known: false,
    };
  }

  const primary = `${c1}${c2}`;
  const bSub = parseP1P2Byte(opts.subcode, opts.radix);

  if (bSub === null) {
    // Omit suffix and resolve family wildcard without fabricating '-00'
    return lookupDaikinError(primary, locale, severity);
  }

  const subNum = (bSub >> 2).toString().padStart(2, '0');
  return lookupDaikinError(`${primary}-${subNum}`, locale, severity);
}

/**
 * Parse a pre-decoded `error_entity` string.
 * Rejects common inactive sentinels ('OK', '00', '00-00', 'none', 'unavailable', etc.).
 */
export function parsePreDecodedError(
  rawState: string | null | undefined,
  locale: DaikinLocale = 'en',
  profile: 'generic' | 'daikin_p1p2' = 'daikin_p1p2',
): DaikinErrorLookupResult {
  const normalized = (rawState ?? '').trim().toUpperCase();
  if (INACTIVE_SENTINELS.has(normalized)) {
    return { active: false };
  }

  if (profile === 'daikin_p1p2') {
    if (!DAIKIN_MMI_REGEX.test(normalized)) {
      return { active: false };
    }
    return lookupDaikinError(normalized, locale);
  }

  // Generic profile: display raw non-sentinel error token without Daikin table lookup
  return {
    active: true,
    severity: 'error',
    code: normalized,
    title: normalized,
    cause: '',
    known: false,
  };
}
