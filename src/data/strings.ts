import { stringsEn, type StringKey } from './strings.en';

export type { StringKey };
const packs: Record<string, Record<string, string>> = { en: stringsEn };
let lang = 'en';
export function setLanguage(l: string) { if (packs[l]) lang = l; }

/** Look up an interface string and fill {placeholders}. */
export function t(key: StringKey | string, params: Record<string, string | number> = {}): string {
  const s = packs[lang][key] ?? stringsEn[key as StringKey] ?? key;
  return s.replace(/\{([^}]+)\}/g, (m, name: string) => (name in params ? String(params[name]) : m));
}

export function hasString(key: string): boolean { return key in stringsEn; }
