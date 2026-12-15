import { useEffect, useState } from 'react';
import { DailyPuzzle, MonthlyPuzzleFile } from '../types/puzzle';
import { getLocalMonthKey } from '../utils/dateUtils';

interface UseDailyPuzzleResult {
  puzzle: DailyPuzzle | null;
  activeDateKey: string;
  isFallback: boolean;
  loading: boolean;
  error: string | null;
}

export function useDailyPuzzle(dateKey: string): UseDailyPuzzleResult {
  const [puzzle, setPuzzle] = useState<DailyPuzzle | null>(null);
  const [activeDateKey, setActiveDateKey] = useState<string>(dateKey);
  const [isFallback, setIsFallback] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchMonthlyPuzzle() {
      setLoading(true);
      setError(null);

      const monthKey = dateKey.slice(0, 7) || getLocalMonthKey();
      const baseUrl = import.meta.env.BASE_URL;

      try {
        let res = await fetch(`${baseUrl}puzzles/${monthKey}.JSON`);

        // Fallback to December 2026 sample pack if current month JSON isn't added yet
        if (!res.ok) {
          res = await fetch(`${baseUrl}puzzles/2026-12.JSON`);
        }

        if (!res.ok) {
          throw new Error('Could not load puzzle pack.');
        }

        const data: MonthlyPuzzleFile = await res.json();
        const availableDates = Object.keys(data.puzzles).sort();

        if (availableDates.length === 0) {
          throw new Error('Monthly puzzle file is empty.');
        }

        const exactMatch = data.puzzles[dateKey];
        if (!cancelled) {
          if (exactMatch) {
            setPuzzle(exactMatch);
            setActiveDateKey(dateKey);
            setIsFallback(false);
          } else {
            // Use the most recent puzzle in the file if today's date isn't authored yet
            const fallbackDate =
              availableDates.filter((d) => d <= dateKey).pop() ?? availableDates[0];
            setPuzzle(data.puzzles[fallbackDate]);
            setActiveDateKey(fallbackDate);
            setIsFallback(true);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load daily puzzles.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchMonthlyPuzzle();
    return () => {
      cancelled = true;
    };
  }, [dateKey]);

  return { puzzle, activeDateKey, isFallback, loading, error };
}