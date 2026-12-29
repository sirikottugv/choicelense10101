import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../config/firebase';
import type { AuthUser } from '../types';

const LOCAL_USERS_KEY = 'choicelens_local_users_v1';
const LOCAL_SESSION_KEY = 'choicelens_local_session_v1';

interface LocalAccountRecord {
  uid: string;
  email: string;
  displayName: string;
  passwordHash: string;
}

type LocalListener = (user: AuthUser | null) => void;
const localListeners = new Set<LocalListener>();

function hashLocalPassword(input: string): string {
  // Lightweight non-cryptographic hash ONLY for local unconfigured-Firebase preview accounts
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `local_${(h >>> 0).toString(16)}`;
}

function getLocalAccounts(): LocalAccountRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? (JSON.parse(raw) as LocalAccountRecord[]) : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: LocalAccountRecord[]) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(accounts));
}

function getLocalSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(LOCAL_SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function setLocalSession(user: AuthUser | null) {
  if (user) {
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(LOCAL_SESSION_KEY);
  }
  localListeners.forEach((cb) => cb(user));
}

export function friendlyAuthError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  if (message.includes('auth/invalid-credential') || message.includes('auth/wrong-password')) {
    return 'Incorrect email or password. Please try again.';
  }
  if (message.includes('auth/user-not-found')) {
    return 'No account found with this email address.';
  }
  if (message.includes('auth/email-already-in-use')) {
    return 'An account already exists with this email. Try signing in instead.';
  }
  if (message.includes('auth/weak-password')) {
    return 'Please choose a password of at least 6 characters.';
  }
  if (message.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (message.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in popup was closed before completing.';
  }
  return message.replace(/^Firebase:\s*/i, '').trim() || 'Authentication failed.';
}

export function subscribeToAuth(callback: (user: AuthUser | null) => void): () => void {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, (fbUser) => {
      if (!fbUser) {
        callback(null);
        return;
      }
      callback({
        uid: fbUser.uid,
        email: fbUser.email || '',
        displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Shopper',
        photoURL: fbUser.photoURL,
        provider: 'firebase',
      });
    });
  }

  localListeners.add(callback);
  callback(getLocalSession());
  return () => {
    localListeners.delete(callback);
  };
}

export async function signInWithEmail(email: string, password: string): Promise<AuthUser> {
  if (isFirebaseConfigured && auth) {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return {
      uid: cred.user.uid,
      email: cred.user.email || email,
      displayName: cred.user.displayName || email.split('@')[0],
      photoURL: cred.user.photoURL,
      provider: 'firebase',
    };
  }

  const normalized = email.trim().toLowerCase();
  const accounts = getLocalAccounts();
  const match = accounts.find((a) => a.email === normalized);
  if (!match) {
    throw new Error('No local account found for this email. Create an account first.');
  }
  if (match.passwordHash !== hashLocalPassword(password)) {
    throw new Error('Incorrect password. Please try again.');
  }
  const user: AuthUser = {
    uid: match.uid,
    email: match.email,
    displayName: match.displayName,
    provider: 'local',
  };
  setLocalSession(user);
  return user;
}

export async function registerWithEmail(
  name: string,
  email: string,
  password: string
): Promise<AuthUser> {
  if (isFirebaseConfigured && auth) {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
    return {
      uid: cred.user.uid,
      email: cred.user.email || email,
      displayName: name.trim() || email.split('@')[0],
      photoURL: cred.user.photoURL,
      provider: 'firebase',
    };
  }

  const normalized = email.trim().toLowerCase();
  const accounts = getLocalAccounts();
  if (accounts.some((a) => a.email === normalized)) {
    throw new Error('An account already exists with this email. Try signing in instead.');
  }
  const newAccount: LocalAccountRecord = {
    uid: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    email: normalized,
    displayName: name.trim() || normalized.split('@')[0],
    passwordHash: hashLocalPassword(password),
  };
  saveLocalAccounts([...accounts, newAccount]);
  const user: AuthUser = {
    uid: newAccount.uid,
    email: newAccount.email,
    displayName: newAccount.displayName,
    provider: 'local',
  };
  setLocalSession(user);
  return user;
}

export async function signInWithGoogle(): Promise<AuthUser> {
  if (isFirebaseConfigured && auth && googleProvider) {
    const result = await signInWithPopup(auth, googleProvider);
    GoogleAuthProvider.credentialFromResult(result);
    return {
      uid: result.user.uid,
      email: result.user.email || '',
      displayName: result.user.displayName || result.user.email?.split('@')[0] || 'Shopper',
      photoURL: result.user.photoURL,
      provider: 'firebase',
    };
  }

  throw new Error(
    'Google Sign-In requires Firebase Auth credentials (VITE_FIREBASE_*) in your .env file. You can use Email Sign-In / Create Account in local session mode for now.'
  );
}

export async function resetPassword(email: string): Promise<string> {
  if (isFirebaseConfigured && auth) {
    await sendPasswordResetEmail(auth, email.trim());
    return `Password reset link sent to ${email.trim()}. Check your inbox.`;
  }

  return 'Firebase Auth is not configured in this environment, so email password resets are unavailable. Create a new local account or configure VITE_FIREBASE_* in .env.';
}

export async function signOutUser(): Promise<void> {
  if (isFirebaseConfigured && auth) {
    await fbSignOut(auth);
    return;
  }
  setLocalSession(null);
}
