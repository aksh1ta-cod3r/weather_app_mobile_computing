import { describeWeather, type WeatherCondition } from './weatherCodes';

const ICONS: Record<WeatherCondition, string> = {
  clear: '☀️',
  partlyCloudy: '⛅',
  cloudy: '☁️',
  fog: '🌫️',
  drizzle: '🌦️',
  rain: '🌧️',
  snow: '🌨️',
  storm: '⛈️',
};

// Only icons that show a sun need a night version.
const NIGHT_ICONS: Partial<Record<WeatherCondition, string>> = {
  clear: '🌙',
  partlyCloudy: '☁️',
  drizzle: '🌧️',
};

export function weatherIcon(code: number, isDay = true): string {
  const { condition } = describeWeather(code);
  return (isDay ? undefined : NIGHT_ICONS[condition]) ?? ICONS[condition];
}
