import { useEffect, useRef, useState } from 'react';
import { GAME_CONFIG } from '../utils/constants.js';

/**
 * useGameTimer
 * Props: { duration, running, onTick, onExpire }
 * Returns: { timeLeft, resetTimer }
 */
export function useGameTimer({ duration = GAME_CONFIG.TIMER_SECONDS, running, onTick, onExpire }) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const timeLeftRef = useRef(duration);
  const onTickRef   = useRef(onTick);
  const onExpireRef = useRef(onExpire);

  // Keep refs up to date without restarting interval
  useEffect(() => { onTickRef.current   = onTick;   }, [onTick]);
  useEffect(() => { onExpireRef.current = onExpire; }, [onExpire]);

  // Reset when running toggles true or duration changes
  useEffect(() => {
    if (!running) return;
    timeLeftRef.current = duration;
    setTimeLeft(duration);

    const id = setInterval(() => {
      timeLeftRef.current -= 1;
      const t = timeLeftRef.current;
      setTimeLeft(t);
      onTickRef.current?.(t);
      if (t <= 0) {
        clearInterval(id);
        onExpireRef.current?.();
      }
    }, 1000);

    return () => clearInterval(id);
  }, [running, duration]);

  const resetTimer = () => {
    timeLeftRef.current = duration;
    setTimeLeft(duration);
  };

  return { timeLeft, resetTimer };
}
