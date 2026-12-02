import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import type { City, CurrentWeather } from '../types/weather';
import { formatLongDate } from '../utils/dates';
import { formatTemperature } from '../utils/format';
import { describeWeather } from '../utils/weatherCodes';
import { StatCard } from './StatCard';

interface Props {
  city: City;
  current: CurrentWeather;
}

/** The top of the main screen: where, when, and the weather right now. */
export function CurrentWeatherView({ city, current }: Props) {
  // A Set removes repeats, e.g. "Singapore, Singapore". The name has its own line.
  const area = [...new Set([city.region, city.country])]
    .filter((part) => part && part !== city.name)
    .join(', ');

  return (
    <View style={styles.container}>
      <Text style={styles.city} numberOfLines={1} adjustsFontSizeToFit>
        {city.name}
      </Text>
      {area !== '' && <Text style={styles.area}>{area}</Text>}
      <Text style={styles.date}>{formatLongDate(current.time)}</Text>

      <Text style={styles.temperature} maxFontSizeMultiplier={1.2}>
        {formatTemperature(current.temperature)}
      </Text>
      <Text style={styles.condition}>{describeWeather(current.weatherCode).label}</Text>

      <View style={styles.stats}>
        <StatCard label="Feels like" value={formatTemperature(current.feelsLike)} />
        <StatCard label="Humidity" value={`${Math.round(current.humidity)}%`} />
        <StatCard label="Wind" value={`${Math.round(current.windSpeed)} km/h`} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', marginTop: 20 },
  city: { color: colors.text, fontSize: 34, fontWeight: '600', textAlign: 'center' },
  area: { color: colors.textMuted, fontSize: 16, marginTop: 2, textAlign: 'center' },
  date: { color: colors.textMuted, fontSize: 16, marginTop: 8 },
  temperature: {
    color: colors.text,
    fontSize: 112,
    fontWeight: '200',
    fontVariant: ['tabular-nums'],
    marginTop: 12,
  },
  condition: { color: colors.text, fontSize: 22, fontWeight: '500', textAlign: 'center' },
  stats: { flexDirection: 'row', gap: 10, marginTop: 28, alignSelf: 'stretch' },
});
