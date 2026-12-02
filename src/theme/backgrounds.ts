import type { CurrentWeather } from '../types/weather';
import { describeWeather, type WeatherCondition } from '../utils/weatherCodes';
import { colors } from './colors';

/** Gradient colours from the top of the screen to the bottom. */
type Gradient = readonly [top: string, middle: string, bottom: string];

// Every colour is dark enough for the app's light text to stay readable.
const DAY: Record<WeatherCondition, Gradient> = {
  clear: ['#0f4c9c', '#17539b', '#1f5a9e'],
  partlyCloudy: ['#24508a', '#2a568a', '#385a7e'],
  cloudy: ['#3a4a60', '#42536a', '#4a5b70'],
  fog: ['#4a545e', '#4f5963', '#535d66'],
  drizzle: ['#2c4a60', '#33546b', '#3b5a70'],
  rain: ['#1f3448', '#2a455c', '#38566e'],
  snow: ['#3c5878', '#405a7a', '#465f7c'],
  storm: ['#1e1c34', '#2e2c4c', '#424062'],
};

const NIGHT: Record<WeatherCondition, Gradient> = {
  clear: ['#070d24', '#101c40', '#22305e'],
  partlyCloudy: ['#0c1428', '#18243f', '#2a3856'],
  cloudy: ['#12161f', '#1d232f', '#2c3442'],
  fog: ['#181c22', '#252a31', '#363c44'],
  drizzle: ['#0c1822', '#162733', '#243a48'],
  rain: ['#08121b', '#10202d', '#1c3242'],
  snow: ['#141e30', '#213048', '#354660'],
  storm: ['#0a0916', '#161428', '#26233e'],
};

export interface Background {
  /** Shown behind the gradient. */
  color: string;
  /** CSS text for the `backgroundImage` style. */
  gradient: string;
}

/** Chooses the screen's background. Without weather yet, uses the default blue. */
export function getBackground(current?: CurrentWeather): Background {
  if (!current) return { color: colors.background, gradient: colors.gradient };

  const { condition } = describeWeather(current.weatherCode);
  const [top, middle, bottom] = (current.isDay ? DAY : NIGHT)[condition];
  return {
    color: top,
    gradient: `linear-gradient(180deg, ${top} 0%, ${middle} 60%, ${bottom} 100%)`,
  };
}
