import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import type { HourlyForecast } from '../types/weather';
import { formatRainChance, formatTemperature } from '../utils/format';
import { describeWeather } from '../utils/weatherCodes';
import { weatherIcon } from '../utils/weatherIcons';
import { ForecastCard } from './ForecastCard';

interface Props {
  hours: HourlyForecast[];
  /** The city's local time now, so the current hour can say "Now". */
  currentTime: string;
}

/** The next 24 hours, scrolling sideways. */
export function HourlyForecastList({ hours, currentTime }: Props) {
  const currentHour = currentTime.slice(0, 13); // e.g. "2026-12-03T02"

  return (
    <ForecastCard title="Next 24 hours">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {hours.map((hour, index) => {
          const time = hour.time.startsWith(currentHour) ? 'Now' : hour.time.slice(11);
          const rain = formatRainChance(hour.rainChance);
          const temperature = formatTemperature(hour.temperature);
          const label = [
            time,
            describeWeather(hour.weatherCode).label,
            temperature,
            rain && `${rain} chance of rain`,
          ]
            .filter(Boolean)
            .join(', ');

          return (
            // The index keeps keys unique if clocks go back and an hour repeats.
            <View key={`${hour.time}-${index}`} style={styles.hour} accessible accessibilityLabel={label}>
              <Text style={styles.time}>{time}</Text>
              <Text style={styles.icon}>{weatherIcon(hour.weatherCode, hour.isDay)}</Text>
              <Text style={styles.temperature}>{temperature}</Text>
              <Text style={styles.rain}>{rain ?? ' '}</Text>
            </View>
          );
        })}
      </ScrollView>
    </ForecastCard>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 8 },
  hour: { minWidth: 60, paddingHorizontal: 6, alignItems: 'center', gap: 6 },
  time: { color: colors.textMuted, fontSize: 14, fontVariant: ['tabular-nums'] },
  icon: { fontSize: 24 },
  temperature: { color: colors.text, fontSize: 18, fontWeight: '600' },
  rain: { color: colors.textMuted, fontSize: 13 },
});
