import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { CitySearch } from './src/components/CitySearch';
import { CurrentWeatherView } from './src/components/CurrentWeatherView';
import { DailyForecastList } from './src/components/DailyForecastList';
import { HourlyForecastList } from './src/components/HourlyForecastList';
import { useLocation } from './src/hooks/useLocation';
import { useWeather } from './src/hooks/useWeather';
import { getBackground } from './src/theme/backgrounds';
import { colors } from './src/theme/colors';
import type { City } from './src/types/weather';

export default function App() {
  const [city, setCity] = useState<City | null>(null);
  const location = useLocation(setCity);
  const { locate } = location;
  const { weather, loading, error, reload } = useWeather(city);
  const background = getBackground(weather?.current);

  // Ask for the user's location once, when the app opens.
  useEffect(() => {
    void locate();
  }, [locate]);

  function handleSelect(selected: City) {
    location.cancel(); // the user chose a city, so a late GPS result must not replace it
    setCity(selected);
  }

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: background.color, backgroundImage: background.gradient },
      ]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <StatusBar style="light" />
        <CitySearch
          locating={location.locating}
          onSelect={handleSelect}
          onUseLocation={() => void locate()}
        />
        {location.error && (
          <>
            <Text style={styles.error}>{location.error.message}</Text>
            {location.error.canOpenSettings && (
              <Button color={colors.text} title="Open Settings" onPress={() => void Linking.openSettings()} />
            )}
          </>
        )}

        {loading && <ActivityIndicator color={colors.text} />}
        {error && (
          <>
            <Text style={styles.error}>{error}</Text>
            <Button color={colors.text} title="Try again" onPress={reload} />
          </>
        )}
        {city && weather && (
          <>
            <CurrentWeatherView city={city} current={weather.current} />
            <HourlyForecastList
              // A new city starts back at "Now" instead of keeping the old scroll position.
              key={city.id}
              hours={weather.hourly}
              currentTime={weather.current.time}
            />
            <DailyForecastList days={weather.daily} currentTime={weather.current.time} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingTop: 70, paddingHorizontal: 24, paddingBottom: 50, gap: 8 },
  error: { color: colors.error },
});
