import { Language } from '../types/puzzle';
import { formatTimer } from './dateUtils';

export function buildCrosswordShareText(
  puzzleNumber: number,
  elapsedSeconds: number,
  solution: (string | null)[][],
  lang: Language
): string {
  const gridEmoji = solution
    .map((row) =>
      // Reverse visually for LTR plain-text apps so RTL layout looks accurate
      [...row]
        .reverse()
        .map((cell) => (cell === null ? '⬛' : '🟩'))
        .join('')
    )
    .join('\n');

  const url = window.location.origin;

  if (lang === 'ar') {
    return `🌙 هلال — الكلمات المتقاطعة #${puzzleNumber}\n⏱️ الوقت: ${formatTimer(elapsedSeconds)}\n${gridEmoji}\nالعب يومياً: ${url}`;
  }
  return `🌙 Hilal Mini Crossword #${puzzleNumber}\n⏱️ Time: ${formatTimer(elapsedSeconds)}\n${gridEmoji}\nPlay daily: ${url}`;
}

export function buildQuizShareText(
  puzzleNumber: number,
  answers: (number | null)[],
  correctIndices: number[],
  lang: Language
): string {
  const squares = correctIndices
    .map((correctIdx, idx) => (answers[idx] === correctIdx ? '🟩' : '🟥'))
    .join('');

  const score = correctIndices.filter((c, idx) => answers[idx] === c).length;
  const url = window.location.origin;

  if (lang === 'ar') {
    return `🌙 هلال — المسابقة اليومية #${puzzleNumber}\nالنتيجة: ${score}/${correctIndices.length}\n${squares}\nالعب يومياً: ${url}`;
  }
  return `🌙 Hilal Daily Islamic Quiz #${puzzleNumber}\nScore: ${score}/${correctIndices.length}\n${squares}\nPlay daily: ${url}`;
}

export async function shareOrCopyText(text: string): Promise<'shared' | 'copied' | 'failed'> {
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return 'shared';
    } catch {
      // Fall back to clipboard if user cancels or share fails
    }
  }

  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}