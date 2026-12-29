import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  ChevronDown,
  Globe2,
  HelpCircle,
  Home,
  LogOut,
  Menu,
  Scale,
  Settings,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useComparison } from '../context/ComparisonContext';
import { usePreferences } from '../context/PreferencesContext';
import { BrandLogo } from './BrandLogo';
import { ComparisonFloatingBar } from './ComparisonFloatingBar';
import { CountryCurrencyModal } from './CountryCurrencyModal';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, signOut, isFirebaseConfigured } = useAuth();
  const { country, currency } = usePreferences();
  const { compareItems } = useComparison();
  const navigate = useNavigate();
  const location = useLocation();
  const showFloatingBar = compareItems.length > 0 && location.pathname !== '/compare';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [countryModalOpen, setCountryModalOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Home', icon: Home, end: true },
    {
      to: '/compare',
      label: 'Compare Products',
      icon: Scale,
      badge: compareItems.length > 0 ? compareItems.length : undefined,
    },
    { to: '/saved', label: 'Saved Comparisons', icon: Bookmark },
    { to: '/how-it-works', label: 'How It Works', icon: HelpCircle },
  ];

  const handleSignOut = async () => {
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3F1] text-[#2F3A34]">
      <header className="sticky top-0 z-40 border-b border-[#D5DBD2] bg-[#FAF9F7]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="rounded-lg flex-shrink-0" aria-label="ChoiceLens Home">
            <BrandLogo showTagline />
          </Link>

          <nav
            className="hidden lg:flex items-center gap-1 bg-lavender-soft p-1 rounded-xl border border-lavender-border"
            aria-label="Primary navigation"
          >
            {navItems.map(({ to, label, icon: Icon, badge, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-white text-navy-900 shadow-soft ring-1 ring-brand-200'
                      : 'text-navy-600 hover:text-navy-900 hover:bg-white/70'
                  }`
                }
              >
                <Icon className="w-4 h-4 text-brand-700" />
                <span>{label}</span>
                {badge !== undefined && (
                  <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#8F5642] text-white">
                    {badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCountryModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-bold bg-lavender-soft border border-lavender-border text-navy-900 hover:border-brand-400 hover:bg-lavender transition-colors"
              title={`Active market: ${country.name} (${currency.code}) — click to change globally`}
            >
              <Globe2 className="w-3.5 h-3.5 text-[#505D55] flex-shrink-0" />
              <span className="hidden sm:inline">{country.code}</span>
              <span className="hidden sm:inline text-[#A1A79E]">·</span>
              <span className="text-[#8F5642]">
                {currency.symbol} {currency.code}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#5A665F] hidden sm:inline" />
            </button>

            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
                aria-label="Account menu"
                aria-expanded={profileMenuOpen}
              >
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName}
                    className="w-7 h-7 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-navy-900 text-white flex items-center justify-center text-xs font-bold">
                    {user?.displayName?.charAt(0).toUpperCase() || (
                      <User className="w-4 h-4" />
                    )}
                  </div>
                )}
                <span className="text-xs font-semibold text-navy-800 max-w-[100px] truncate hidden md:inline">
                  {user?.displayName || 'Account'}
                </span>
              </button>

              {profileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setProfileMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-card py-2 z-20">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-bold text-navy-900 truncate">
                        {user?.displayName}
                      </p>
                      <p className="text-xs text-navy-500 truncate">{user?.email}</p>
                      {!isFirebaseConfigured && (
                        <p className="mt-1 text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-1.5 py-0.5 inline-block">
                          Local session mode (Firebase env unset)
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/settings');
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-medium text-navy-700 hover:bg-lavender-soft flex items-center gap-2.5"
                    >
                      <Settings className="w-4 h-4 text-brand-700" />
                      Profile &amp; Global Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setCountryModalOpen(true);
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-medium text-navy-700 hover:bg-lavender-soft flex items-center gap-2.5"
                    >
                      <Globe2 className="w-4 h-4 text-brand-700" />
                      Country &amp; Currency
                    </button>
                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full px-4 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2.5"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 bg-white text-navy-900 hover:bg-slate-50"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1.5">
            {navItems.map(({ to, label, icon: Icon, badge, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive
                      ? 'bg-lavender text-brand-700 border border-brand-200'
                      : 'text-navy-700 hover:bg-slate-50'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  {label}
                </span>
                {badge !== undefined && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-brand-700 text-white">
                    {badge}
                  </span>
                )}
              </NavLink>
            ))}
            <NavLink
              to="/settings"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-navy-700 hover:bg-slate-50"
            >
              <Settings className="w-4 h-4" />
              Profile &amp; Settings
            </NavLink>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        )}
      </header>

      <main className={`flex-1 ${showFloatingBar ? 'pb-24' : ''}`}>{children}</main>

      <ComparisonFloatingBar />

      <footer className="border-t border-slate-200 bg-lavender-soft mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-md">
            <BrandLogo size="sm" />
            <p className="text-sm text-navy-500 leading-relaxed">
              Compare Clearly. Decide Confidently. Multi-platform search with honest
              source status, variant-aware matching, original currency preservation, and
              server-side Gemini AI analysis.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-navy-600">
            <Link to="/" className="hover:text-navy-900 transition-colors">
              Home
            </Link>
            <Link to="/compare" className="hover:text-navy-900 transition-colors">
              Compare Products
            </Link>
            <Link to="/saved" className="hover:text-navy-900 transition-colors">
              Saved Comparisons
            </Link>
            <Link to="/how-it-works" className="hover:text-navy-900 transition-colors">
              How It Works
            </Link>
            <Link to="/settings" className="hover:text-navy-900 transition-colors">
              Settings
            </Link>
          </div>
        </div>
      </footer>

      <CountryCurrencyModal
        open={countryModalOpen}
        onClose={() => setCountryModalOpen(false)}
      />
    </div>
  );
};
