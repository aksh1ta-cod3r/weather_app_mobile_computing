import { useCallback, useEffect, useRef, useState } from 'react';

import { detectCity, LocationError } from '../api/location';
import type { City } from '../types/weather';

/** Finds the user's city on demand. Pass a state setter as `onFound`. */
export function useLocation(onFound: (city: City) => void) {
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<LocationError | null>(null);
  // Each attempt gets a number; results from older attempts are ignored.
  const attempt = useRef(0);

  const locate = useCallback(async () => {
    const thisAttempt = ++attempt.current;
    setLocating(true);
    setError(null);
    try {
      const city = await detectCity();
      if (thisAttempt === attempt.current) onFound(city);
    } catch (err) {
      if (thisAttempt === attempt.current && err instanceof LocationError) setError(err);
    } finally {
      if (thisAttempt === attempt.current) setLocating(false);
    }
  }, [onFound]);

  /** Ignores any location still on its way, e.g. because the user searched instead. */
  const cancel = useCallback(() => {
    attempt.current++;
    setLocating(false);
    setError(null);
  }, []);

  useEffect(
    () => () => {
      attempt.current++;
    },
    [],
  );

  return { locating, error, locate, cancel };
}
