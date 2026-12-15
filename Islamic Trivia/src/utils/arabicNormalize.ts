export function normalizeArabicChar(char: string): string {
  if (!char) return '';
  const trimmed = char.trim().charAt(0);
  return trimmed
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u065F\u0670]/g, ''); // strip tashkeel/diacritics
}

export function isArabicLetter(char: string): boolean {
  return /^[\u0621-\u064A]$/.test(char);
}