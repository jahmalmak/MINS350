// Profile Preferences are device settings in Prototype 2; Specification 2's User_Profile has no preference columns.
const KEY = 'sea.preferences';

export interface Preferences {
  radiusMiles: number;
  eventReminders: boolean;
  savedEventReminders: boolean;
  nearbyAlerts: boolean;
  showRecommendedFirst: boolean;
}

export const DEFAULT_PREFERENCES: Preferences = {
  radiusMiles: 5,
  eventReminders: true,
  savedEventReminders: true,
  nearbyAlerts: true,
  showRecommendedFirst: true,
};

export function loadPreferences(): Preferences {
  try {
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export const savePreferences = (p: Preferences) => localStorage.setItem(KEY, JSON.stringify(p));
