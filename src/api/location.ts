import * as Location from 'expo-location';

import type { City } from '../types/weather';

const POSITION_TIMEOUT_MS = 15_000;
const CITY_NAME_TIMEOUT_MS = 6_000;

/** An error whose message is safe to show to the user. */
export class LocationError extends Error {
  /** True when the user can fix this in the iPhone's Settings. */
  readonly canOpenSettings: boolean;

  constructor(message: string, canOpenSettings = false) {
    super(message);
    this.canOpenSettings = canOpenSettings;
  }
}

/** Waits for a result, but gives up after a set time. */
function withTimeout<T>(promise: Promise<T>, milliseconds: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timed out')), milliseconds);
    promise.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

async function getPosition() {
  try {
    return await withTimeout(
      // Weather doesn't need exact GPS, and low accuracy is quicker.
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }),
      POSITION_TIMEOUT_MS,
    );
  } catch {
    // Fall back to a position the phone saved in the last hour.
    const saved = await Location.getLastKnownPositionAsync({ maxAge: 60 * 60 * 1000 });
    if (saved) return saved;
    throw new LocationError('Could not find your location. Try again or search for a city.');
  }
}

/** Finds the user's position and city, asking for permission if needed. */
export async function detectCity(): Promise<City> {
  try {
    if (!(await Location.hasServicesEnabledAsync())) {
      throw new LocationError(
        'Location Services are turned off. Turn them on in Settings, or search for a city.',
      );
    }

    // Shows the iPhone's pop-up the first time; afterwards returns the saved answer.
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) {
      throw new LocationError(
        'Location access is off. Allow it in Settings, or search for a city.',
        !permission.canAskAgain,
      );
    }

    const { coords } = await getPosition();
    // 2 decimals is roughly 1 km: enough for weather, and shares less exact data.
    const latitude = Number(coords.latitude.toFixed(2));
    const longitude = Number(coords.longitude.toFixed(2));

    let address: Location.LocationGeocodedAddress | undefined;
    try {
      [address] = await withTimeout(
        Location.reverseGeocodeAsync({ latitude, longitude }),
        CITY_NAME_TIMEOUT_MS,
      );
    } catch {
      // Weather still works without a city name.
    }

    return {
      id: 'current-location',
      name: address?.city ?? address?.subregion ?? address?.region ?? 'Current location',
      region: address?.region ?? undefined,
      country: address?.country ?? undefined,
      latitude,
      longitude,
    };
  } catch (error) {
    if (error instanceof LocationError) throw error;
    throw new LocationError('Could not find your location. Try again or search for a city.');
  }
}
