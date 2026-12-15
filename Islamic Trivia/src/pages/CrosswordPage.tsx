import { useEffect, useMemo, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Clock, Eye, RotateCcw, Share2 } from 'lucide-react';
import {
  CrosswordProgress,
  DailyPuzzle,
  Direction,
  Language,
} from '../types/puzzle';
import { isArabicLetter, normalizeArabicChar } from '../utils/arabicNormalize';
import { formatTimer } from '../utils/dateUtils';
import { buildCrosswordShareText } from '../utils/shareFormatter';
import { ArabicKeyboard } from '../components/crossword/ArabicKeyboard';
import { ShareModal } from '../components/shared/ShareModal';

interface CrosswordPageProps {
  lang: Language;
  puzzle: DailyPuzzle;
  savedProgress?: CrosswordProgress;
  onSaveProgress: (progress: CrosswordProgress) => void;
  onComplete: (elapsedSeconds: number) => void;
}

const GRID_SIZE = 5;

function createEmptyGrid(): string[][] {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(''));
}

export function CrosswordPage({
  lang,
  puzzle,
  savedProgress,
  onSaveProgress,
  onComplete,
}: CrosswordPageProps) {
  const { crossword } = puzzle;
  const solution = crossword.solution;

  // Find first playable cell (scanning row 0..4, right-to-left col 0..4)
  const firstCell = useMemo(() => {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (solution[r][c] !== null) return { row: r, col: c };
      }
    }
    return { row: 0, col: 0 };
  }, [solution]);

  const [userGrid, setUserGrid] = useState<string[][]>(
    () => savedProgress?.grid ?? createEmptyGrid()
  );
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(
    () => savedProgress?.elapsedSeconds ?? 0
  );
  const [completed, setCompleted] = useState<boolean>(
    () => savedProgress?.completed ?? false
  );
  const [selected, setSelected] = useState<{ row: number; col: number }>(firstCell);
  const [direction, setDirection] = useState<Direction>('across');
  const [showShareModal, setShowShareModal] = useState(false);

  // Map clue numbers to (row, col)
  const cellNumbers = useMemo(() => {
    const map: Record<string, number> = {};
    [...crossword.clues.across, ...crossword.clues.down].forEach((clue) => {
      map[`${clue.row}-${clue.col}`] = clue.number;
    });
    return map;
  }, [crossword.clues]);

  // All clues in order for prev/next navigation
  const orderedClues = useMemo(
    () => [
      ...crossword.clues.across.map((c) => ({ ...c, dir: 'across' as Direction })),
      ...crossword.clues.down.map((c) => ({ ...c, dir: 'down' as Direction })),
    ],
    [crossword.clues]
  );

  // Find active clue matching current selected cell + direction
  const activeClue = useMemo(() => {
    const list = crossword.clues[direction];
    const match = list.find((clue) => {
      if (direction === 'across') {
        return (
          selected.row === clue.row &&
          selected.col >= clue.col &&
          selected.col < clue.col + clue.length
        );
      }
      return (
        selected.col === clue.col &&
        selected.row >= clue.row &&
        selected.row < clue.row + clue.length
      );
    });
    if (match) return { ...match, dir: direction };

    // Fallback to the perpendicular direction if the cell only belongs to one word
    const altDir: Direction = direction === 'across' ? 'down' : 'across';
    const altMatch = crossword.clues[altDir].find((clue) => {
      if (altDir === 'across') {
        return (
          selected.row === clue.row &&
          selected.col >= clue.col &&
          selected.col < clue.col + clue.length
        );
      }
      return (
        selected.col === clue.col &&
        selected.row >= clue.row &&
        selected.row < clue.row + clue.length
      );
    });
    return altMatch ? { ...altMatch, dir: altDir } : orderedClues[0];
  }, [crossword.clues, direction, selected, orderedClues]);

  // Helper to check if a cell belongs to the highlighted active word
  const isInActiveWord = (r: number, c: number) => {
    if (!activeClue) return false;
    if (activeClue.dir === 'across') {
      return r === activeClue.row && c >= activeClue.col && c < activeClue.col + activeClue.length;
    }
    return c === activeClue.col && r >= activeClue.row && r < activeClue.row + activeClue.length;
  };

  // Timer tick while active
  useEffect(() => {
    if (completed) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [completed]);

  // Persist progress whenever grid, timer, or completion changes
  useEffect(() => {
    onSaveProgress({ grid: userGrid, elapsedSeconds, completed });
  }, [userGrid, elapsedSeconds, completed, onSaveProgress]);

  // Check victory
  const checkSolved = useCallback(
    (gridToCheck: string[][]) => {
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const expected = solution[r][c];
          if (expected !== null) {
            if (normalizeArabicChar(gridToCheck[r][c]) !== normalizeArabicChar(expected)) {
              return false;
            }
          }
        }
      }
      return true;
    },
    [solution]
  );

  // Move cursor forward (Across advances right-to-left: col + 1; Down advances row + 1)
  const moveStep = useCallback(
    (row: number, col: number, dir: Direction, step: 1 | -1) => {
      let nr = row + (dir === 'down' ? step : 0);
      let nc = col + (dir === 'across' ? step : 0);
      if (
        nr >= 0 &&
        nr < GRID_SIZE &&
        nc >= 0 &&
        nc < GRID_SIZE &&
        solution[nr][nc] !== null
      ) {
        setSelected({ row: nr, col: nc });
      }
    },
    [solution]
  );

  const handleInputLetter = useCallback(
    (rawChar: string) => {
      if (completed) return;
      const char = normalizeArabicChar(rawChar);
      if (!isArabicLetter(char)) return;

      const { row, col } = selected;
      if (solution[row][col] === null) return;

      const nextGrid = userGrid.map((r) => [...r]);
      nextGrid[row][col] = char;
      setUserGrid(nextGrid);

      if (checkSolved(nextGrid)) {
        setCompleted(true);
        onComplete(elapsedSeconds);
        setShowShareModal(true);
        return;
      }

      const activeDir = activeClue?.dir ?? direction;
      moveStep(row, col, activeDir, 1);
    },
    [completed, selected, solution, userGrid, checkSolved, onComplete, elapsedSeconds, activeClue, direction, moveStep]
  );

  const handleBackspace = useCallback(() => {
    if (completed) return;
    const { row, col } = selected;
    const activeDir = activeClue?.dir ?? direction;

    if (userGrid[row][col]) {
      const nextGrid = userGrid.map((r) => [...r]);
      nextGrid[row][col] = '';
      setUserGrid(nextGrid);
    } else {
      const pr = row - (activeDir === 'down' ? 1 : 0);
      const pc = col - (activeDir === 'across' ? 1 : 0);
      if (pr >= 0 && pc >= 0 && solution[pr][pc] !== null) {
        const nextGrid = userGrid.map((r) => [...r]);
        nextGrid[pr][pc] = '';
        setUserGrid(nextGrid);
        setSelected({ row: pr, col: pc });
      }
    }
  }, [completed, selected, activeClue, direction, userGrid, solution]);

  const handleCellClick = (row: number, col: number) => {
    if (solution[row][col] === null) return;
    if (selected.row === row && selected.col === col) {
      setDirection((prev) => (prev === 'across' ? 'down' : 'across'));
    } else {
      setSelected({ row, col });
    }
  };

  const jumpClue = (delta: 1 | -1) => {
    const idx = orderedClues.findIndex(
      (c) => c.number === activeClue.number && c.dir === activeClue.dir
    );
    const next = orderedClues[(idx + delta + orderedClues.length) % orderedClues.length];
    setDirection(next.dir);
    setSelected({ row: next.row, col: next.col });
  };

  const handleRevealCell = () => {
    if (completed) return;
    const { row, col } = selected;
    const expected = solution[row][col];
    if (!expected) return;
    const nextGrid = userGrid.map((r) => [...r]);
    nextGrid[row][col] = expected;
    setUserGrid(nextGrid);
    if (checkSolved(nextGrid)) {
      setCompleted(true);
      onComplete(elapsedSeconds);
      setShowShareModal(true);
    }
  };

  const handleReset = () => {
    if (completed) return;
    setUserGrid(createEmptyGrid());
    setSelected(firstCell);
  };

  // Support desktop physical keyboards as well (RTL-aware Arrow keys)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'ArrowLeft') {
        // In RTL, visual left = col + 1
        e.preventDefault();
        moveStep(selected.row, selected.col, 'across', 1);
      } else if (e.key === 'ArrowRight') {
        // In RTL, visual right = col - 1
        e.preventDefault();
        moveStep(selected.row, selected.col, 'across', -1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveStep(selected.row, selected.col, 'down', 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveStep(selected.row, selected.col, 'down', -1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setDirection((d) => (d === 'across' ? 'down' : 'across'));
      } else if (e.key.length === 1 && isArabicLetter(normalizeArabicChar(e.key))) {
        e.preventDefault();
        handleInputLetter(e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleInputLetter, moveStep, selected]);

  const shareText = buildCrosswordShareText(
    puzzle.puzzleNumber,
    elapsedSeconds,
    solution,
    lang
  );

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-md flex-col justify-between">
      {/* Top Game Sub-bar */}
      <div className="px-4 pt-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 rounded-full bg-[#E9F5EE] px-3 py-1 text-xs font-bold text-[#14532D]">
            <Clock className="h-3.5 w-3.5"/>
            <span className="font-mono">{formatTimer(elapsedSeconds)}</span>
          </div>

          <h1 className="font-arabic text-sm font-extrabold text-[#1C1917]">
            {crossword.title}
          </h1>

          <div className="flex items-center gap-1.5">
            {completed ? (
              <button
                onClick={() => setShowShareModal(true)}
                className="flex items-center gap-1 rounded-full bg-[#14532D] px-3 py-1 text-xs font-bold text-white"
              >
                <Share2 className="h-3.5 w-3.5"/>
                <span>{lang === 'ar' ? 'مشاركة' : 'Share'}</span>
              </button>
            ) : (
              <>
                <button
                  onClick={handleRevealCell}
                  title="كشف حرف"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2D9C8] bg-white text-[#57534E] hover:border-[#C89B3C]"
                >
                  <Eye className="h-4 w-4"/>
                </button>
                <button
                  onClick={handleReset}
                  title="مسح الشبكة"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2D9C8] bg-white text-[#57534E] hover:border-[#C89B3C]"
                >
                  <RotateCcw className="h-3.5 w-3.5"/>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Active Clue Banner (RTL) */}
        <div
          dir="rtl"
          className="font-arabic mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[#E7DEC9] bg-white px-2.5 py-2.5 shadow-2xs"
        >
          <button
            type="button"
            onClick={() => jumpClue(-1)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2] text-[#57534E] hover:bg-[#F6ECD4]"
            aria-label="التلميح السابق"
          >
            <ChevronRight className="h-4 w-4"/>
          </button>

          <button
            type="button"
            onClick={() => setDirection((d) => (d === 'across' ? 'down' : 'across'))}
            className="flex-1 text-center"
          >
            <div className="text-[11px] font-bold text-[#14532D]">
              {activeClue.number} • {activeClue.dir === 'across' ? 'أفقي (من اليمين لليسار)' : 'عمودي'}
            </div>
            <div className="mt-0.5 text-sm font-bold text-[#1C1917] leading-snug">
              {activeClue.clue}
            </div>
          </button>

          <button
            type="button"
            onClick={() => jumpClue(1)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2] text-[#57534E] hover:bg-[#F6ECD4]"
            aria-label="التلميح التالي"
          >
            <ChevronLeft className="h-4 w-4"/>
          </button>
        </div>

        {/* 5x5 RTL Crossword Grid */}
        <div className="mx-auto my-4 w-full max-w-[320px]">
          <div
            dir="rtl"
            className="font-arabic grid aspect-square grid-cols-5 overflow-hidden rounded-2xl border-2 border-[#14532D] bg-[#14532D] shadow-sm"
          >
            {solution.map((rowArr, r) =>
              rowArr.map((cellVal, c) => {
                const isBlocked = cellVal === null;
                const isSelectedCell = selected.row === r && selected.col === c;
                const inWord = isInActiveWord(r, c);
                const clueNum = cellNumbers[`${r}-${c}`];

                if (isBlocked) {
                  return (
                    <div
                      key={`${r}-${c}`}
                      className="border border-[#14532D]/40 bg-[#14532D]"
                    />
                  );
                }

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => handleCellClick(r, c)}
                    className={`relative flex items-center justify-center border border-[#D8CEBC] text-2xl font-extrabold transition-colors ${
                      completed
                        ? 'bg-[#E9F5EE] text-[#14532D]'
                        : isSelectedCell
                        ? 'bg-[#F3D88B] text-[#1C1917] ring-2 ring-inset ring-[#C89B3C]'
                        : inWord
                        ? 'bg-[#FBF3DC] text-[#1C1917]'
                        : 'bg-white text-[#1C1917]'
                    }`}
                  >
                    {/* Top-Right Clue Number for Arabic RTL */}
                    {clueNum !== undefined && (
                      <span className="absolute top-0.5 right-1 text-[10px] font-bold leading-none text-[#6B6459]">
                        {clueNum}
                      </span>
                    )}
                    <span>{userGrid[r][c]}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Custom On-Screen Arabic Keyboard */}
      <ArabicKeyboard
        direction={activeClue?.dir ?? direction}
        onBackspace={handleBackspace}
        onKeyPress={handleInputLetter}
        onToggleDirection={() =>
          setDirection((d) => (d === 'across' ? 'down' : 'across'))
        }
      />

      {/* Completion & Share Modal */}
      <ShareModal isOpen={showShareModal} onClose={() => setShowShareModal(false)}
        lang={lang}
        title={lang === 'ar' ? 'أحسنت! تم حل المتقاطعة' : 'Mashallah! Crossword Solved'}
        subtitle={
          lang === 'ar'
            ? `أنهيت لغز #${puzzle.puzzleNumber} في ${formatTimer(elapsedSeconds)}`
            : `Solved Puzzle #${puzzle.puzzleNumber} in ${formatTimer(elapsedSeconds)}`
        }
        shareText={shareText}
        previewContent={
          <div className="space-y-1">
            <div className="text-xs font-bold text-[#78716C]">
              {lang === 'ar' ? 'وقت الإنجاز' : 'Completion Time'}
            </div>
            <div className="font-mono text-3xl font-extrabold text-[#14532D]">
              {formatTimer(elapsedSeconds)}
            </div>
          </div>
        }
        nextGameLabel={
          lang === 'ar' ? 'العب مسابقة الأسئلة اليومية ←' : 'Play Daily MCQ Quiz →'
        }
        nextGamePath="/quiz"
      />
    </div>
  );
}