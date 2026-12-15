import { useEffect, useState } from 'react';
import { Check, X, ArrowRight, ArrowLeft, BookOpen, Share2 } from 'lucide-react';
import { DailyPuzzle, Language, QuizProgress } from '../types/puzzle';
import { buildQuizShareText } from '../utils/shareFormatter';
import { ShareModal } from '../components/shared/ShareModal';

interface QuizPageProps {
  lang: Language;
  puzzle: DailyPuzzle;
  savedProgress?: QuizProgress;
  onSaveProgress: (progress: QuizProgress) => void;
  onComplete: (correctCount: number, totalCount: number) => void;
}

const OPTION_LETTERS = {
  en: ['A', 'B', 'C', 'D'],
  ar: ['أ', 'ب', 'ج', 'د'],
};

export function QuizPage({
  lang,
  puzzle,
  savedProgress,
  onSaveProgress,
  onComplete,
}: QuizPageProps) {
  const isAr = lang === 'ar';
  const questions = puzzle.quiz;

  const [answers, setAnswers] = useState<(number | null)[]>(
    () => savedProgress?.answers ?? Array(questions.length).fill(null)
  );
  const [currentIndex, setCurrentIndex] = useState<number>(
    () => savedProgress?.currentIndex ?? 0
  );
  const [completed, setCompleted] = useState<boolean>(
    () => savedProgress?.completed ?? false
  );
  const [showShareModal, setShowShareModal] = useState(false);

  const currentQuestion = questions[currentIndex];
  const selectedAnswer = answers[currentIndex];
  const isAnswered = selectedAnswer !== null;

  useEffect(() => {
    onSaveProgress({ answers, currentIndex, completed });
  }, [answers, currentIndex, completed, onSaveProgress]);

  const handleSelectOption = (optionIdx: number) => {
    if (isAnswered) return;
    const nextAnswers = [...answers];
    nextAnswers[currentIndex] = optionIdx;
    setAnswers(nextAnswers);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      if (!completed) {
        const correctCount = questions.filter(
          (q, idx) => answers[idx] === q.correctIndex
        ).length;
        setCompleted(true);
        onComplete(correctCount, questions.length);
      }
      setShowShareModal(true);
    }
  };

  const correctIndices = questions.map((q) => q.correctIndex);
  const score = questions.filter((q, idx) => answers[idx] === q.correctIndex).length;
  const shareText = buildQuizShareText(puzzle.puzzleNumber, answers, correctIndices, lang);

  return (
    <main className="mx-auto max-w-md px-4 py-5">
      {/* 5-Step Progress Strip */}
      <div className="mb-4">
        <div className="grid grid-cols-5 gap-2">
          {questions.map((q, idx) => {
            const ans = answers[idx];
            const isCurrent = idx === currentIndex;
            let barStyle = 'bg-[#E5DDD0] text-[#78716C]';

            if (ans !== null) {
              barStyle =
                ans === q.correctIndex
                  ? 'bg-[#14532D] text-white'
                  : 'bg-[#B91C1C] text-white';
            } else if (isCurrent) {
              barStyle = 'bg-[#C89B3C] text-white';
            }

            return (
              <button
                key={q.id}
                type="button"
                disabled={ans === null && idx > currentIndex}
                onClick={() => setCurrentIndex(idx)}
                className={`flex h-7 items-center justify-center rounded-full text-xs font-bold transition ${barStyle}`}
              >
                {ans !== null ? (
                  ans === q.correctIndex ? (
                    <Check className="h-3.5 w-3.5"/>
                  ) : (
                    <X className="h-3.5 w-3.5"/>
                  )
                ) : (
                  idx + 1
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-2 flex items-center justify-between text-xs font-semibold text-[#78716C]">
          <span>
            {isAr
              ? `السؤال ${currentIndex + 1} من ${questions.length}`
              : `Question ${currentIndex + 1} of ${questions.length}`}
          </span>
          {completed && (
            <button
              onClick={() => setShowShareModal(true)}
              className="inline-flex items-center gap-1 font-bold text-[#14532D] hover:underline"
            >
              <Share2 className="h-3.5 w-3.5"/>
              <span>{isAr ? 'مشاركة النتيجة' : 'Share Score'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Question Card (Strictly Selected Language) */}
      <div className="rounded-2xl border border-[#E7E0D2] bg-white p-5 shadow-xs">
        <span className="inline-block rounded-full bg-[#F6ECD4] px-3 py-1 text-xs font-bold text-[#8E6514]">
          {currentQuestion.topic[lang]}
        </span>

        <h1 className="mt-3 text-lg font-extrabold leading-relaxed text-[#1C1917]">
          {currentQuestion.question[lang]}
        </h1>

        {/* 4 Option Buttons */}
        <div className="mt-5 space-y-2.5">
          {currentQuestion.options[lang].map((optionText, idx) => {
            const isCorrect = idx === currentQuestion.correctIndex;
            const isChosen = selectedAnswer === idx;

            let btnStyle =
              'border-[#E2D9C8] bg-white text-[#1C1917] hover:border-[#14532D]';

            if (isAnswered) {
              if (isCorrect) {
                btnStyle = 'border-[#14532D] bg-[#14532D] text-white';
              } else if (isChosen) {
                btnStyle = 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]';
              } else {
                btnStyle = 'border-[#ECE6DA] bg-[#FAF7F2] text-[#A8A29E]';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-3 text-start text-sm font-bold transition ${btnStyle}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                      isAnswered && isCorrect
                        ? 'bg-white/20 text-white'
                        : 'bg-[#FAF7F2] text-[#57534E]'
                    }`}
                  >
                    {OPTION_LETTERS[lang][idx]}
                  </span>
                  <span>{optionText}</span>
                </div>

                {isAnswered && isCorrect && <Check className="h-4 w-4 shrink-0"/>}
                {isAnswered && isChosen && !isCorrect && (
                  <X className="h-4 w-4 shrink-0"/>
                )}
              </button>
            );
          })}
        </div>

        {/* Post-Answer Explanation & Hadith/Ayah Reference (Same Language as UI) */}
        {isAnswered && (
          <div className="mt-5 rounded-xl border border-[#E4D9BF] bg-[#FAF4E4] p-4">
            <div className="text-xs font-extrabold text-[#14532D]">
              {selectedAnswer === currentQuestion.correctIndex
                ? isAr
                  ? 'إجابة صحيحة!'
                  : 'Correct!'
                : isAr
                ? 'إجابة خاطئة'
                : 'Not quite'}
            </div>

            <p className="mt-1.5 text-sm leading-relaxed text-[#292524]">
              {currentQuestion.explanation[lang]}
            </p>

            <div className="mt-2.5 flex items-start gap-1.5 border-t border-[#E6DAC0] pt-2 text-xs font-semibold text-[#7C5B17]">
              <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0"/>
              <span>{currentQuestion.reference[lang]}</span>
            </div>
          </div>
        )}
      </div>

      {/* Next / View Results CTA */}
      {isAnswered && (
        <button
          type="button"
          onClick={handleNext}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#14532D] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0F4223]"
        >
          <span>
            {currentIndex < questions.length - 1
              ? isAr
                ? 'السؤال التالي'
                : 'Next Question'
              : isAr
              ? 'عرض النتيجة والمشاركة'
              : 'See Results & Share'}
          </span>
          {isAr ? <ArrowLeft className="h-4 w-4"/> : <ArrowRight className="h-4 w-4"/>}
        </button>
      )}

      {/* Completion & Share Modal */}
      <ShareModal isOpen={showShareModal} onClose={() => setShowShareModal(false)}
        lang={lang}
        title={isAr ? 'اكتملت المسابقة اليومية!' : 'Daily Quiz Complete!'}
        subtitle={
          isAr
            ? `أحرزت ${score} من ${questions.length} في مسابقة #${puzzle.puzzleNumber}`
            : `You scored ${score} out of ${questions.length} on Quiz #${puzzle.puzzleNumber}`
        }
        shareText={shareText}
        previewContent={
          <div className="space-y-2">
            <div className="text-2xl tracking-widest">
              {correctIndices
                .map((c, idx) => (answers[idx] === c ? '🟩' : '🟥'))
                .join(' ')}
            </div>
            <div className="text-lg font-extrabold text-[#14532D]">
              {score} / {questions.length}
            </div>
          </div>
        }
        nextGameLabel={
          isAr ? 'العب الكلمات المتقاطعة المصغرة ←' : 'Play Arabic Mini Crossword →'
        }
        nextGamePath="/crossword"
      />
    </main>
  );
}