import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ComparisonProvider } from './context/ComparisonContext';
import { PreferencesProvider } from './context/PreferencesContext';
import { AuthPage } from './pages/AuthPage';
import { ComparePage } from './pages/ComparePage';
import { CountrySetupPage } from './pages/CountrySetupPage';
import { DashboardPage } from './pages/DashboardPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SavedComparisonsPage } from './pages/SavedComparisonsPage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PreferencesProvider>
          <ComparisonProvider>
            <Routes>
              <Route path="/auth" element={<AuthPage />} />
              <Route
                path="/setup"
                element={
                  <ProtectedRoute requireOnboarding={false}>
                    <CountrySetupPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <DashboardPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/search"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <SearchResultsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/product/:platformId/:itemId"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <ProductDetailPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/compare"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <ComparePage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/saved"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <SavedComparisonsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <SettingsPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/how-it-works"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <HowItWorksPage />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ComparisonProvider>
        </PreferencesProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
