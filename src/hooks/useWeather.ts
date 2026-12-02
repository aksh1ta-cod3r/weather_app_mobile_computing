import { useCallback, useEffect, useState } from 'react';

import { fetchWeather, WeatherApiError } from '../api/openMeteo';
import type { City, Weather } from '../types/weather';

/** Loads weather for a city, and reloads it whenever the city changes. */
export function useWeather(city: City | null) {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  const latitude = city?.latitude;
  const longitude = city?.longitude;

  // Never show one city's weather under another city's name.
  useEffect(() => {
    setWeather(null);
  }, [latitude, longitude]);

  useEffect(() => {
    if (latitude === undefined || longitude === undefined) return;

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchWeather({ latitude, longitude }, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setWeather(result);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          err instanceof WeatherApiError ? err.message : 'Something went wrong. Please try again.',
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    // Runs when the city changes or the screen closes: cancel the old request.
    return () => controller.abort();
  }, [latitude, longitude, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  return { weather, loading, error, reload };
}
