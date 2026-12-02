/** A place we can show weather for. */
export interface City {
  id: string;
  name: string;
  /** State, province, etc. Helps tell apart cities with the same name. */
  region?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

// Temperatures are always stored in Celsius and wind in km/h.
// We convert only when displaying, so switching units needs no new download.
// Times are the city's own local time, e.g. "2026-12-03T02:00".

export interface CurrentWeather {
  time: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  isDay: boolean;
}

export interface HourlyForecast {
  time: string;
  temperature: number;
  weatherCode: number;
  /** Percent, or null when Open-Meteo has no value. */
  rainChance: number | null;
  isDay: boolean;
}

export interface DailyForecast {
  /** Date only, e.g. "2026-12-03". */
  date: string;
  weatherCode: number;
  high: number;
  low: number;
  rainChance: number | null;
}

export interface Weather {
  timezone: string;
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
}
