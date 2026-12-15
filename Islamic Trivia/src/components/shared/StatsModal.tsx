import { X, Flame, Trophy, Clock, CheckCircle2 } from 'lucide-react';
import { Language, UserStats } from '../../types/puzzle';
import { formatTimer } from '../../utils/dateUtils';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  stats: UserStats;
}

export function StatsModal({ isOpen, onClose, lang, stats }: StatsModalProps) {
  if (!isOpen) return null;
  const isAr = lang === 'ar';

  const quizAccuracy =
    stats.totalQuizAnswered > 0
      ? Math.round((stats.totalQuizCorrect / stats.totalQuizAnswered) * 100)
      : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
      <div className="relative w-full max-w-sm rounded-3xl border border-[#E7E0D2] bg-[#FAF7F2] p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 end-4 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#78716C] shadow-xs hover:text-[#1C1917]"
          aria-label="Close"
        >
          <X className="h-4 w-4"/>
        </button>

        <h2 className="text-lg font-extrabold text-[#1C1917]">
          {isAr ? 'إحصائياتك اليومية' : 'Your Daily Stats'}
        </h2>
        <p className="mt-0.5 text-xs text-[#78716C]">
          {isAr ? 'محفوظة محلياً على جهازك' : 'Saved locally on this device'}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-[#E7E0D2] bg-white p-3.5 text-center">
            <Flame className="mx-auto mb-1 h-5 w-5 text-[#C89B3C]"/>
            <div className="text-2xl font-extrabold text-[#1C1917]">{stats.currentStreak}</div>
            <div className="text-xs font-medium text-[#78716C]">
              {isAr ? 'السلسلة الحالية' : 'Current Streak'}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E7E0D2] bg-white p-3.5 text-center">
            <Trophy className="mx-auto mb-1 h-5 w-5 text-[#14532D]"/>
            <div className="text-2xl font-extrabold text-[#1C1917]">{stats.maxStreak}</div>
            <div className="text-xs font-medium text-[#78716C]">
              {isAr ? 'أطول سلسلة' : 'Best Streak'}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E7E0D2] bg-white p-3.5 text-center">
            <Clock className="mx-auto mb-1 h-5 w-5 text-[#14532D]"/>
            <div className="text-2xl font-extrabold text-[#1C1917]">
              {stats.bestCrosswordSeconds !== null
                ? formatTimer(stats.bestCrosswordSeconds)
                : '--:--'}
            </div>
            <div className="text-xs font-medium text-[#78716C]">
              {isAr ? 'أسرع متقاطعة' : 'Best Crossword'}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E7E0D2] bg-white p-3.5 text-center">
            <CheckCircle2 className="mx-auto mb-1 h-5 w-5 text-[#C89B3C]"/>
            <div className="text-2xl font-extrabold text-[#1C1917]">{quizAccuracy}%</div>
            <div className="text-xs font-medium text-[#78716C]">
              {isAr ? 'دقة المسابقة' : 'Quiz Accuracy'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}