import { Link } from 'react-router-dom';
import { Clock, CheckCircle2, Grid3X3, BookOpenCheck } from 'lucide-react';
import { DailyPuzzle, DailyProgressMap, Language } from '../types/puzzle';
import { formatGregorianDate, formatHijriDate, formatTimer } from '../utils/dateUtils';

interface HomePageProps {
  lang: Language;
  puzzle: DailyPuzzle | null;
  activeDateKey: string;
  isFallback: boolean;
  progress: DailyProgressMap;
  countdown: { hours: string; minutes: string; seconds: string };
}

export function HomePage({
  lang,
  puzzle,
  activeDateKey,
  isFallback,
  progress,
  countdown,
}: HomePageProps) {
  const isAr = lang === 'ar';
  const today = new Date();
  const dayProgress = progress[activeDateKey];

  const crosswordDone = dayProgress?.crossword?.completed ?? false;
  const crosswordTime = dayProgress?.crossword?.elapsedSeconds ?? 0;

  const quizDone = dayProgress?.quiz?.completed ?? false;
  const quizScore =
    quizDone && puzzle && dayProgress?.quiz
      ? puzzle.quiz.filter((q, idx) => dayProgress.quiz?.answers[idx] === q.correctIndex).length
      : null;

  return (
    <main className="mx-auto max-w-md px-4 py-5">
      {/* Gregorian + Hijri Date Banner */}
      <div className="mb-5 rounded-xl border border-[#E4DAC4] bg-[#F6ECD4]/70 px-3.5 py-2.5 text-center text-xs font-semibold text-[#6F5318]">
        <span>{formatGregorianDate(today, lang)}</span>
        <span className="mx-2 text-[#C89B3C]">•</span>
        <span>{formatHijriDate(today, lang)}</span>
      </div>

      {/* Section Title */}
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-sm font-extrabold tracking-wide text-[#57534E] uppercase">
          {isAr ? 'ألعاب اليوم' : "Today's Daily Games"}
        </h1>
        {puzzle && (
          <span className="rounded-full bg-[#ECE5D8] px-2.5 py-0.5 text-xs font-bold text-[#57534E]">
            #{puzzle.puzzleNumber}
          </span>
        )}
      </div>

      {/* Game Cards */}
      <div className="space-y-3.5">
        {/* Card 1: Arabic Mini Crossword */}
        <Link className="group block rounded-2xl border border-[#E7E0D2] bg-white p-4 shadow-xs transition hover:border-[#14532D] hover:shadow-md" to="/crossword">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="font-arabic text-base font-extrabold text-[#1C1917]">
                  {isAr ? 'الكلمات المتقاطعة المصغرة' : 'Arabic Mini Crossword'}
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#78716C]">
                {isAr
                  ? 'شبكة ٥×٥ • باللغة العربية فقط • دقيقتان'
                  : '5×5 Grid • Arabic Only • ~2 min'}
              </p>

              <div className="mt-3.5 flex items-center gap-2">
                {crosswordDone ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E9F5EE] px-3 py-1.5 text-xs font-bold text-[#14532D]">
                    <CheckCircle2 className="h-3.5 w-3.5"/>
                    {isAr
                      ? `مكتملة (${formatTimer(crosswordTime)})`
                      : `Solved (${formatTimer(crosswordTime)})`}
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-lg bg-[#14532D] px-4 py-1.5 text-xs font-bold text-white transition group-hover:bg-[#0F4223]">
                    {isAr ? 'ابدأ اللعب' : 'Play'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#E7E0D2] bg-[#FAF7F2] text-[#14532D]">
              <Grid3X3 className="h-8 w-8"/>
            </div>
          </div>
        </Link>

        {/* Card 2: Daily 5-Question MCQ Quiz */}
        <Link className="group block rounded-2xl border border-[#E7E0D2] bg-white p-4 shadow-xs transition hover:border-[#14532D] hover:shadow-md" to="/quiz">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <h2 className="text-base font-extrabold text-[#1C1917]">
                {isAr ? 'مسابقة الأسئلة اليومية' : 'Daily Islamic MCQ Quiz'}
              </h2>
              <p className="mt-1 text-xs text-[#78716C]">
                {isAr
                  ? '٥ أسئلة إسلامية • عربي أو إنجليزي'
                  : '5 Islamic Trivia Questions • AR / EN'}
              </p>

              <div className="mt-3.5 flex items-center gap-2">
                {quizDone && quizScore !== null ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E9F5EE] px-3 py-1.5 text-xs font-bold text-[#14532D]">
                    <CheckCircle2 className="h-3.5 w-3.5"/>
                    {isAr ? `النتيجة: ${quizScore}/5` : `Score: ${quizScore}/5`}
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-lg bg-[#14532D] px-4 py-1.5 text-xs font-bold text-white transition group-hover:bg-[#0F4223]">
                    {isAr ? 'ابدأ المسابقة' : 'Play'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#E7E0D2] bg-[#FAF7F2] text-[#C89B3C]">
              <BookOpenCheck className="h-8 w-8"/>
            </div>
          </div>
        </Link>
      </div>

      {/* Midnight Countdown */}
      <div className="mt-6 rounded-2xl border border-[#E7E0D2] bg-white p-4 text-center">
        <div className="flex items-center justify-center gap-1.5 text-sm font-bold text-[#1C1917]">
          <Clock className="h-4 w-4 text-[#C89B3C]"/>
          <span>{isAr ? 'الألغاز الجديدة بعد:' : 'Next puzzles in'}</span>
          <span className="font-mono text-[#14532D]" dir="ltr">
            {countdown.hours}:{countdown.minutes}:{countdown.seconds}
          </span>
        </div>
        <p className="mt-1 text-xs text-[#78716C]">
          {isAr
            ? 'تتجدد الألغاز تلقائياً كل ليلة الساعة ١٢ منتصف الليل'
            : 'Refreshes automatically every night at 12:00 AM local time'}
        </p>
        {isFallback && (
          <p className="mt-2 text-[11px] font-medium text-[#9A6F18]">
            {isAr
              ? `معاينة لغز تاريخ ${activeDateKey}`
              : `Previewing sample puzzle (${activeDateKey})`}
          </p>
        )}
      </div>
    </main>
  );
}