import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import {
  CrosswordProgress,
  DailyProgressMap,
  Language,
  QuizProgress,
  UserStats,
} from './types/puzzle';
import { getYesterdayDateKey } from './utils/dateUtils';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useMidnightTimer } from './hooks/useMidnightTimer';
import { useDailyPuzzle } from './hooks/useDailyPuzzle';
import { Header } from './components/layout/Header';
import { StatsModal } from './components/shared/StatsModal';
import { HomePage } from './pages/HomePage';
import { CrosswordPage } from './pages/CrosswordPage';
import { QuizPage } from './pages/QuizPage';

const DEFAULT_STATS: UserStats = {
  currentStreak: 0,
  maxStreak: 0,
  lastCompletedDate: null,
  crosswordsSolved: 0,
  bestCrosswordSeconds: null,
  quizzesCompleted: 0,
  totalQuizCorrect: 0,
  totalQuizAnswered: 0,
};

export function App() {
  const [lang, setLang] = useLocalStorage<Language>('hilal_lang', 'en');
  const [progress, setProgress] = useLocalStorage<DailyProgressMap>('hilal_progress', {});
  const [stats, setStats] = useLocalStorage<UserStats>('hilal_stats', DEFAULT_STATS);
  const [showStats, setShowStats] = useState(false);

  const countdown = useMidnightTimer();
  const { puzzle, activeDateKey, isFallback, loading, error } = useDailyPuzzle(
    countdown.dateKey
  );

  // Sync HTML dir and lang attributes globally
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const updateStreak = useCallback(
    (prev: UserStats): UserStats => {
      if (prev.lastCompletedDate === activeDateKey) return prev;
      const yesterday = getYesterdayDateKey();
      const nextStreak = prev.lastCompletedDate === yesterday ? prev.currentStreak + 1 : 1;
      return {
        ...prev,
        currentStreak: nextStreak,
        maxStreak: Math.max(prev.maxStreak, nextStreak),
        lastCompletedDate: activeDateKey,
      };
    },
    [activeDateKey]
  );

  const handleSaveCrossword = useCallback(
    (cwProgress: CrosswordProgress) => {
      setProgress((prev) => ({
        ...prev,
        [activeDateKey]: { ...prev[activeDateKey], crossword: cwProgress },
      }));
    },
    [activeDateKey, setProgress]
  );

  const handleCrosswordComplete = useCallback(
    (elapsedSeconds: number) => {
      setStats((prev) => {
        const withStreak = updateStreak(prev);
        return {
          ...withStreak,
          crosswordsSolved: withStreak.crosswordsSolved + 1,
          bestCrosswordSeconds:
            withStreak.bestCrosswordSeconds === null
              ? elapsedSeconds
              : Math.min(withStreak.bestCrosswordSeconds, elapsedSeconds),
        };
      });
    },
    [setStats, updateStreak]
  );

  const handleSaveQuiz = useCallback(
    (quizProgress: QuizProgress) => {
      setProgress((prev) => ({
        ...prev,
        [activeDateKey]: { ...prev[activeDateKey], quiz: quizProgress },
      }));
    },
    [activeDateKey, setProgress]
  );

  const handleQuizComplete = useCallback(
    (correctCount: number, totalCount: number) => {
      setStats((prev) => {
        const withStreak = updateStreak(prev);
        return {
          ...withStreak,
          quizzesCompleted: withStreak.quizzesCompleted + 1,
          totalQuizCorrect: withStreak.totalQuizCorrect + correctCount,
          totalQuizAnswered: withStreak.totalQuizAnswered + totalCount,
        };
      });
    },
    [setStats, updateStreak]
  );

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <div className="min-h-dvh bg-[#FAF7F2] text-[#1C1917]">
        <Header
          lang={lang}
          onToggleLang={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
          streak={stats.currentStreak}
          onOpenStats={() => setShowStats(true)}
        />

        {loading ? (
          <div className="flex h-64 items-center justify-center text-sm font-bold text-[#78716C]">
            {lang === 'ar' ? 'جاري تحميل ألغاز اليوم...' : "Loading today's puzzles..."}
          </div>
        ) : error || !puzzle ? (
          <div className="mx-auto mt-10 max-w-md px-4 text-center text-sm font-semibold text-red-700">
            {error ?? 'Puzzle unavailable.'}
          </div>
        ) : (
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  activeDateKey={activeDateKey}
                  countdown={countdown}
                  isFallback={isFallback}
                  lang={lang}
                  progress={progress}
                  puzzle={puzzle}
                />
              }
            />
            <Route
              path="/crossword"
              element={
                <CrosswordPage
                  key={`cw-${activeDateKey}`}
                  lang={lang}
                  onComplete={handleCrosswordComplete}
                  onSaveProgress={handleSaveCrossword}
                  puzzle={puzzle}
                  savedProgress={progress[activeDateKey]?.crossword}
                />
              }
            />
            <Route
              path="/quiz"
              element={
                <QuizPage
                  key={`quiz-${activeDateKey}`}
                  lang={lang}
                  onComplete={handleQuizComplete}
                  onSaveProgress={handleSaveQuiz}
                  puzzle={puzzle}
                  savedProgress={progress[activeDateKey]?.quiz}
                />
              }
            />
            <Route path="*" element={<Navigate replace to="/"/>} />
          </Routes>
        )}

        <StatsModal isOpen={showStats} onClose={() => setShowStats(false)}
          lang={lang}
          stats={stats}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;