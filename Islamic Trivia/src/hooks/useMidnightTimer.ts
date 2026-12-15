import { useEffect, useState } from 'react';
import { getCountdownToMidnight, getLocalDateKey } from '../utils/dateUtils';

export function useMidnightTimer(onMidnightRollover?: (newDateKey: string) => void) {
  const [countdown, setCountdown] = useState(getCountdownToMidnight);
  const [dateKey, setDateKey] = useState(getLocalDateKey);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(getCountdownToMidnight());
      const currentKey = getLocalDateKey();
      if (currentKey !== dateKey) {
        setDateKey(currentKey);
        onMidnightRollover?.(currentKey);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [dateKey, onMidnightRollover]);

  return { ...countdown, dateKey };
}