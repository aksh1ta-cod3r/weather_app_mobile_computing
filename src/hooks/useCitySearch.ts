import { useCallback, useEffect, useState } from 'react';

import { searchCities, WeatherApiError } from '../api/openMeteo';
import type { City } from '../types/weather';

const TYPING_PAUSE_MS = 350;
const MIN_LETTERS = 2;

/** Finds cities matching `query`, waiting for a short pause in typing first. */
export function useCitySearch(query: string) {
  const [results, setResults] = useState<City[]>([]);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const name = query.trim();

  useEffect(() => {
    setMessage(null);
    setFailed(false);
    if (name.length < MIN_LETTERS) {
      setResults([]);
      setSearching(false);
      return;
    }

    // Earlier results stay visible while searching, so the list doesn't flicker.
    const controller = new AbortController();
    setSearching(true);

    const timer = setTimeout(async () => {
      try {
        const cities = await searchCities(name, controller.signal);
        if (controller.signal.aborted) return;
        setResults(cities);
        if (cities.length === 0) setMessage(`No city found for “${name}”.`);
      } catch (err) {
        if (controller.signal.aborted) return;
        setResults([]);
        setFailed(true);
        setMessage(
          err instanceof WeatherApiError ? err.message : 'Search failed. Please try again.',
        );
      }
      setSearching(false);
    }, TYPING_PAUSE_MS);

    // Runs when the text changes: cancel the old search.
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [name, retryCount]);

  const retry = useCallback(() => setRetryCount((count) => count + 1), []);

  return { results, searching, message, failed, retry };
}
