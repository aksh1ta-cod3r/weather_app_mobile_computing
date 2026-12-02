import type { City, Weather } from '../types/weather';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const TIMEOUT_MS = 15_000;

/** An error whose message is safe to show to the user. */
export class WeatherApiError extends Error {}

type Params = Record<string, string>;

// The shape of Open-Meteo's answers (only the parts we use).
interface ForecastResponse {
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
    is_day: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: (number | null)[];
    is_day: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
  };
}

interface GeocodingResponse {
  // Open-Meteo leaves this out completely when nothing matches.
  results?: {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    admin1?: string;
    country?: string;
  }[];
}

/**
 * Downloads JSON, giving up after 15 seconds.
 * `signal` lets the caller cancel a request it no longer needs.
 */
async function getJson<T>(baseUrl: string, params: Params, signal?: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  let timedOut = false;

  if (signal?.aborted) cancel();
  signal?.addEventListener('abort', cancel);
  const timer = setTimeout(() => {
    timedOut = true;
    cancel();
  }, TIMEOUT_MS);

  try {
    const response = await fetch(`${baseUrl}?${new URLSearchParams(params)}`, {
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new WeatherApiError(
        response.status === 429
          ? 'Too many requests. Please wait a minute and try again.'
          : `The weather service had a problem (code ${response.status}). Please try again.`,
      );
    }
    return (await response.json()) as T;
  } catch (error) {
    // Cancelled on purpose: not a real error, so the caller will ignore it.
    if (signal?.aborted || error instanceof WeatherApiError) throw error;
    throw new WeatherApiError(
      timedOut
        ? 'The weather service took too long to answer. Please try again.'
        : 'Could not reach the weather service. Check your internet connection.',
    );
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}

export async function fetchWeather(
  location: Pick<City, 'latitude' | 'longitude'>,
  signal?: AbortSignal,
): Promise<Weather> {
  const data = await getJson<ForecastResponse>(
    FORECAST_URL,
    {
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      current:
        'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
      hourly: 'temperature_2m,weather_code,precipitation_probability,is_day',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      forecast_hours: '24',
      forecast_days: '5',
      timezone: 'auto', // use the city's own time zone
    },
    signal,
  );

  if (!data.current || !data.hourly?.time?.length || !data.daily?.time?.length) {
    throw new WeatherApiError('The weather service sent incomplete data. Please try again.');
  }

  const { current, hourly, daily } = data;
  return {
    timezone: data.timezone,
    current: {
      time: current.time,
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      weatherCode: current.weather_code,
      isDay: current.is_day === 1,
    },
    // Open-Meteo sends separate lists; we join them into one object per hour/day.
    hourly: hourly.time.map((time, i) => ({
      time,
      temperature: hourly.temperature_2m[i],
      weatherCode: hourly.weather_code[i],
      rainChance: hourly.precipitation_probability[i] ?? null,
      isDay: hourly.is_day[i] === 1,
    })),
    daily: daily.time.map((date, i) => ({
      date,
      weatherCode: daily.weather_code[i],
      high: daily.temperature_2m_max[i],
      low: daily.temperature_2m_min[i],
      rainChance: daily.precipitation_probability_max[i] ?? null,
    })),
  };
}

export async function searchCities(query: string, signal?: AbortSignal): Promise<City[]> {
  const name = query.trim();
  if (name.length < 2) return [];

  const data = await getJson<GeocodingResponse>(
    GEOCODING_URL,
    { name, count: '8', language: 'en', format: 'json' },
    signal,
  );
  return (data.results ?? []).map((result) => ({
    id: String(result.id),
    name: result.name,
    region: result.admin1,
    country: result.country,
    latitude: result.latitude,
    longitude: result.longitude,
  }));
}
