import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import type { DailyForecast } from '../types/weather';
import { formatWeekday } from '../utils/dates';
import { formatRainChance, formatTemperature } from '../utils/format';
import { describeWeather } from '../utils/weatherCodes';
import { weatherIcon } from '../utils/weatherIcons';
import { ForecastCard } from './ForecastCard';

interface Props {
  days: DailyForecast[];
  /** The city's local time now, so the current day can say "Today". */
  currentTime: string;
}

/** One row per day: rain chance, low and high. */
export function DailyForecastList({ days, currentTime }: Props) {
  const today = currentTime.slice(0, 10);

  return (
    <ForecastCard title="Next 5 days">
      {days.map((day) => {
        const name = day.date === today ? 'Today' : formatWeekday(day.date);
        const rain = formatRainChance(day.rainChance);
        const low = formatTemperature(day.low);
        const high = formatTemperature(day.high);
        const label = [
          name,
          describeWeather(day.weatherCode).label,
          rain && `${rain} chance of rain`,
          `low ${low}`,
          `high ${high}`,
        ]
          .filter(Boolean)
          .join(', ');

        return (
          <View key={day.date} style={styles.row} accessible accessibilityLabel={label}>
            <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit>
              {name}
            </Text>
            <Text style={styles.icon}>{weatherIcon(day.weatherCode)}</Text>
            <Text style={styles.rain}>{rain}</Text>
            <Text style={styles.low}>{low}</Text>
            <Text style={styles.high}>{high}</Text>
          </View>
        );
      })}
    </ForecastCard>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 16 },
  name: { color: colors.text, fontSize: 16, flex: 1 },
  icon: { fontSize: 22, marginHorizontal: 8 },
  rain: { color: colors.textMuted, fontSize: 14, minWidth: 48, textAlign: 'right' },
  low: { color: colors.textMuted, fontSize: 16, minWidth: 48, textAlign: 'right' },
  high: { color: colors.text, fontSize: 16, fontWeight: '600', minWidth: 48, textAlign: 'right' },
});
