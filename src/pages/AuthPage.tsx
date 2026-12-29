import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe2,
  Layers,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { Spinner } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';

type AuthMode = 'signin' | 'signup' | 'forgot';

export const AuthPage: React.FC = () => {
  const { user, loading: authLoading, signIn, register, googleSignIn, sendReset, isFirebaseConfigured } =
    useAuth();
  const { preferences, loading: prefsLoading } = usePreferences();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/';

  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (authLoading || prefsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-lavender-soft">
        <Spinner className="w-7 h-7 text-brand-700" label="Checking session..." />
      </div>
    );
  }

  if (user) {
    return (
      <Navigate
        to={preferences.onboardingCompleted ? from : '/setup'}
        replace
      />
    );
  }

  const validate = (): string | null => {
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (mode !== 'forgot' && password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    if (mode === 'signup' && !name.trim()) {
      return 'Please enter your name to create an account.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
        navigate(from, { replace: true });
      } else if (mode === 'signup') {
        await register(name, email, password);
        navigate('/setup', { replace: true });
      } else {
        const msg = await sendReset(email);
        setNotice(msg);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      await googleSignIn();
      navigate('/setup', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F4F3F1]">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:col-span-6 bg-gradient-to-br from-[#2F3A34] via-[#46534B] to-[#68756D] text-[#F4F3F1] p-12 flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#B57B66]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#DECEBF]/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 inline-flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-[#DECEBF]/35 flex items-center justify-center">
            <svg viewBox="0 0 40 40" className="w-7 h-7" aria-hidden="true">
              <circle cx="16" cy="20" r="8" fill="none" stroke="#F4F3F1" strokeWidth="2.5" />
              <circle cx="24" cy="20" r="8" fill="none" stroke="#DECEBF" strokeWidth="2.5" />
              <circle cx="20" cy="20" r="2" fill="#F4F3F1" />
            </svg>
          </div>
          <span className="text-xl font-extrabold tracking-tight text-[#F4F3F1]">
            Choice<span className="text-[#DECEBF]">Lens</span>
          </span>
        </div>

        <div className="relative z-10 space-y-6 max-w-lg">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-white">
            Compare Clearly.
            <br />
            <span className="text-[#DECEBF]">Decide Confidently.</span>
          </h2>
          <p className="text-[#E9ECE7] text-base leading-relaxed">
            Search across supported shopping platforms for your country, match exact
            product variants transparently, keep retailer currencies intact, and get
            grounded recommendations powered by Google Gemini.
          </p>

          <div className="grid grid-cols-1 gap-3.5 pt-2">
            {[
              {
                icon: Globe2,
                title: 'Global Country & Currency Preferences',
                desc: 'Original retailer prices preserved alongside verified FX estimates.',
              },
              {
                icon: Layers,
                title: 'Variant-Aware Multi-Platform Matching',
                desc: 'Never confuses 256GB and 512GB models or hides uncertain matches.',
              },
              {
                icon: Sparkles,
                title: 'Server-Side Gemini AI Comparisons',
                desc: 'Balanced analysis strictly grounded in the retrieved specifications.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex items-start gap-3.5 rounded-2xl bg-white/10 border border-[#DECEBF]/25 p-4"
              >
                <div className="w-9 h-9 rounded-xl bg-[#B57B66]/35 border border-[#DECEBF]/35 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-[#F4F3F1]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{title}</p>
                  <p className="text-xs text-[#E9ECE7] mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-[#E9ECE7]">
          <ShieldCheck className="w-4 h-4 text-[#DECEBF]" />
          API credentials stay strictly on the server — never exposed to browsers.
        </div>
      </div>

      {/* Right auth card */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 bg-lavender-soft/60">
        <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-card p-7 sm:p-9 space-y-6">
          <div className="space-y-3 text-center">
            <div className="flex justify-center">
              <BrandLogo size="lg" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-900">
                Welcome to ChoiceLens
              </h1>
              <p className="text-sm text-navy-500 mt-1">
                Make smarter shopping decisions with AI.
              </p>
            </div>
          </div>

          {!isFirebaseConfigured && (
            <div className="rounded-xl bg-[#F4ECE4] border border-[#C7AE98] px-3.5 py-2.5 text-xs text-[#4C3426] leading-relaxed">
              <span className="font-bold">Local session mode:</span> Firebase env vars
              are not configured yet. Email accounts persist locally in your browser so
              you can test the full flow immediately.
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-[#F5EAE5] border border-[#B57B66] px-3.5 py-2.5 text-xs font-medium text-[#7A3528]">
              <AlertCircle className="w-4 h-4 text-[#8F5642] flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="flex items-start gap-2 rounded-xl bg-[#E4EDE7] border border-[#96B8A2] px-3.5 py-2.5 text-xs font-medium text-[#284A36]">
              <CheckCircle2 className="w-4 h-4 text-[#2F6A47] flex-shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          {mode !== 'forgot' && (
            <>
              <button
                type="button"
                onClick={handleGoogle}
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-navy-900 flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </button>

              <div className="relative flex items-center">
                <div className="flex-1 border-t border-slate-200" />
                <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  or with email
                </span>
                <div className="flex-1 border-t border-slate-200" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-navy-700 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Sharma"
                    autoComplete="name"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-navy-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-navy-700">
                    Password
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                        setNotice('');
                      }}
                      className="text-xs font-semibold text-brand-700 hover:text-brand-800"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    autoComplete={
                      mode === 'signup' ? 'new-password' : 'current-password'
                    }
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl text-sm font-bold btn-primary flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <Spinner className="w-4 h-4 text-white" />
              ) : mode === 'signin' ? (
                'Sign in with email'
              ) : mode === 'signup' ? (
                'Create account'
              ) : (
                'Send reset link'
              )}
            </button>
          </form>

          <div className="text-center text-xs text-navy-600 pt-1">
            {mode === 'signin' && (
              <p>
                New to ChoiceLens?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                    setNotice('');
                  }}
                  className="font-bold text-brand-700 hover:text-brand-800"
                >
                  Create account
                </button>
              </p>
            )}
            {mode === 'signup' && (
              <p>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError('');
                    setNotice('');
                  }}
                  className="font-bold text-brand-700 hover:text-brand-800"
                >
                  Sign in
                </button>
              </p>
            )}
            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                  setNotice('');
                }}
                className="font-bold text-brand-700 hover:text-brand-800"
              >
                Back to sign in
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
