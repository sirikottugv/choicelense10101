import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import type { UserPreferences } from '../types';

const PREFS_KEY_PREFIX = 'choicelens_prefs_';

export const DEFAULT_PREFERENCES: UserPreferences = {
  countryCode: 'IN',
  currencyCode: 'INR',
  onboardingCompleted: false,
  updatedAt: new Date().toISOString(),
};

function readLocalPrefs(uid: string): UserPreferences | null {
  try {
    const raw = localStorage.getItem(`${PREFS_KEY_PREFIX}${uid}`);
    if (!raw) return null;
    return JSON.parse(raw) as UserPreferences;
  } catch {
    return null;
  }
}

function writeLocalPrefs(uid: string, prefs: UserPreferences) {
  try {
    localStorage.setItem(`${PREFS_KEY_PREFIX}${uid}`, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

export async function loadUserPreferences(uid: string): Promise<UserPreferences> {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (snap.exists()) {
        const data = snap.data() as { preferences?: Partial<UserPreferences> };
        if (data.preferences?.countryCode && data.preferences?.currencyCode) {
          const merged: UserPreferences = {
            countryCode: data.preferences.countryCode,
            currencyCode: data.preferences.currencyCode,
            onboardingCompleted: Boolean(data.preferences.onboardingCompleted),
            updatedAt: data.preferences.updatedAt || new Date().toISOString(),
          };
          writeLocalPrefs(uid, merged);
          return merged;
        }
      }
    } catch (err) {
      console.warn('Firestore preference read failed, falling back to local mirror:', err);
    }
  }

  return readLocalPrefs(uid) || { ...DEFAULT_PREFERENCES };
}

export async function saveUserPreferences(
  uid: string,
  prefs: UserPreferences
): Promise<UserPreferences> {
  const stamped: UserPreferences = {
    ...prefs,
    updatedAt: new Date().toISOString(),
  };

  writeLocalPrefs(uid, stamped);

  if (isFirebaseConfigured && db) {
    await setDoc(
      doc(db, 'users', uid),
      {
        preferences: stamped,
        updatedAt: stamped.updatedAt,
      },
      { merge: true }
    );
  }

  return stamped;
}
