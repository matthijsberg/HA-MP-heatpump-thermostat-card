import type { Locale } from '../types';
import nl from './nl.json';
import en from './en.json';
import de from './de.json';
import fr from './fr.json';

export type TranslationBundle = typeof en;

const BUNDLES: ReadonlyMap<Locale, TranslationBundle> = new Map([
  ['nl', nl],
  ['en', en],
  ['de', de],
  ['fr', fr],
]);

const INTL_LOCALE: ReadonlyMap<Locale, string> = new Map([
  ['nl', 'nl-NL'],
  ['en', 'en-US'],
  ['de', 'de-DE'],
  ['fr', 'fr-FR'],
]);

export function resolveLocale(
  configLang: 'auto' | Locale | undefined,
  hassLang?: string,
): Locale {
  if (configLang && configLang !== 'auto' && BUNDLES.has(configLang)) {
    return configLang;
  }
  const base = (hassLang ?? '').toLowerCase().split(/[-_]/)[0] as Locale;
  if (BUNDLES.has(base)) {
    return base;
  }
  return 'en';
}

export function getTranslations(locale: Locale): TranslationBundle {
  return BUNDLES.get(locale) ?? en;
}

export function formatDecimal(
  value: number,
  locale: Locale,
  digits = 1,
  haNumberFormat?: string,
): string {
  // Honor HA number_format when explicitly comma-decimal or dot-decimal
  let tag = INTL_LOCALE.get(locale) ?? 'en-US';
  if (haNumberFormat === 'comma_decimal' || haNumberFormat === 'space_comma') {
    tag = 'nl-NL';
  } else if (haNumberFormat === 'decimal_comma') {
    tag = 'en-US';
  }
  return new Intl.NumberFormat(tag, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: false,
  }).format(value);
}

export function formatTempValue(
  value: number,
  locale: Locale,
  digits = 1,
  haNumberFormat?: string,
): string {
  return formatDecimal(value, locale, digits, haNumberFormat);
}
