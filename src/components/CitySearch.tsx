import { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useCitySearch } from '../hooks/useCitySearch';
import { colors } from '../theme/colors';
import type { City } from '../types/weather';

interface Props {
  locating: boolean;
  onSelect: (city: City) => void;
  onUseLocation: () => void;
}

/** The search box, its list of matching cities, and the location button. */
export function CitySearch({ locating, onSelect, onUseLocation }: Props) {
  const [query, setQuery] = useState('');
  const { results, searching, message, failed, retry } = useCitySearch(query);

  function close() {
    setQuery('');
    Keyboard.dismiss();
  }

  return (
    <View>
      <View style={styles.bar}>
        <View style={styles.inputBox}>
          <TextInput
            style={styles.input}
            placeholder="Search for a city"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Search for a city"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => {
              if (failed) retry();
            }}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="words"
          />
          {searching && <ActivityIndicator color={colors.text} />}
          {query !== '' && (
            <Pressable
              onPress={close}
              hitSlop={8}
              style={styles.clear}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>

        <Pressable
          onPress={() => {
            close();
            onUseLocation();
          }}
          disabled={locating}
          style={({ pressed }) => [styles.locate, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Use my location"
          accessibilityState={{ disabled: locating, busy: locating }}
        >
          {locating ? (
            <ActivityIndicator color={colors.text} />
          ) : (
            <Text style={styles.locateIcon}>📍</Text>
          )}
        </Pressable>
      </View>

      {query !== '' && (results.length > 0 || message) && (
        <View style={styles.results}>
          {results.map((city) => {
            const area = [...new Set([city.region, city.country])].filter(Boolean).join(', ');
            return (
              <Pressable
                key={city.id}
                onPress={() => {
                  close();
                  onSelect(city);
                }}
                style={({ pressed }) => [styles.result, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={[city.name, area].filter(Boolean).join(', ')}
              >
                <Text style={styles.name}>{city.name}</Text>
                {area !== '' && <Text style={styles.area}>{area}</Text>}
              </Pressable>
            );
          })}
          {message && (
            <Text style={[styles.message, failed && styles.error]} accessibilityLiveRegion="polite">
              {message}
            </Text>
          )}
          {failed && (
            <Pressable
              onPress={retry}
              style={({ pressed }) => [styles.result, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.name}>Try again</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const card = {
  backgroundColor: colors.card,
  borderColor: colors.cardBorder,
  borderWidth: StyleSheet.hairlineWidth,
  borderRadius: 20,
};

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', gap: 10 },
  inputBox: {
    ...card,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingHorizontal: 16,
    gap: 8,
  },
  input: { flex: 1, color: colors.text, fontSize: 16, paddingVertical: 12 },
  clear: { padding: 6 },
  clearText: { color: colors.textMuted, fontSize: 16 },
  locate: { ...card, width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  locateIcon: { fontSize: 20 },
  pressed: { opacity: 0.6 },
  results: { ...card, marginTop: 8, paddingVertical: 4 },
  result: { minHeight: 48, justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 16 },
  name: { color: colors.text, fontSize: 16 },
  area: { color: colors.textMuted, fontSize: 14, marginTop: 2 },
  message: { color: colors.textMuted, fontSize: 15, paddingVertical: 12, paddingHorizontal: 16 },
  error: { color: colors.error },
});
