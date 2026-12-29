import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  friendlyAuthError,
  registerWithEmail,
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  subscribeToAuth,
} from '../services/auth';
import { isFirebaseConfigured } from '../config/firebase';
import type { AuthUser } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isFirebaseConfigured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  googleSignIn: () => Promise<void>;
  sendReset: (email: string) => Promise<string>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeToAuth((nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });
    return unsub;
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      await signInWithEmail(email, password);
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      await registerWithEmail(name, email, password);
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  };

  const googleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  };

  const sendReset = async (email: string) => {
    try {
      return await resetPassword(email);
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  };

  const signOut = async () => {
    await signOutUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isFirebaseConfigured,
        signIn,
        register,
        googleSignIn,
        sendReset,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
