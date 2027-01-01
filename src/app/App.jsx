import React, { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ScrollToTop from './ScrollToTop';
import HomePage from '../features/home/HomePage';
import ErrorBoundary from '../components/ui/ErrorBoundary';
import ServerErrorPage from '../features/error/ServerErrorPage';
import ROUTES from '../config/routes';
import './App.css';

// Lazy load components for performance optimization (Bolt ⚡)
const ToolsPage = lazy(() => import('../features/tools/ToolsPage'));
const ToolDetailPage = lazy(() => import('../features/tools/ToolDetailPage'));
const PricingPage = lazy(() => import('../features/pricing/PricingPage'));
const AboutPage = lazy(() => import('../features/about/AboutPage'));
const DeveloperPage = lazy(() => import('../features/about/DeveloperPage'));
const AuthPage = lazy(() => import('../features/auth/AuthPage'));
const ProfilePage = lazy(() => import('../features/profile/ProfilePage'));
const ProjectsPage = lazy(() => import('../features/projects/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('../features/projects/ProjectDetailPage'));
const NotFoundPage = lazy(() => import('../features/error/NotFoundPage'));

// Lazy load named exports
const PrivacyPage = lazy(() => import('../features/legal/LegalPages').then(m => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('../features/legal/LegalPages').then(m => ({ default: m.TermsPage })));
const LicensePage = lazy(() => import('../features/legal/LegalPages').then(m => ({ default: m.LicensePage })));
const SecurityPage = lazy(() => import('../features/legal/LegalPages').then(m => ({ default: m.SecurityPage })));

function App() {
  const location = useLocation();
  const isToolView = location.pathname.startsWith('/tools/') && location.pathname !== '/tools';
  const isFirebaseAuthPath = location.pathname.startsWith('/__/');

  // Ignore Firebase internal auth paths to avoid showing the application shell.
  if (isFirebaseAuthPath) return null;

  return (
    <>
      <ScrollToTop />
      <ErrorBoundary fallback={({ reset }) => <ServerErrorPage onRetry={reset} />}>
        <div className="app-container">
          <Header />
          <main className="main-content">
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                <Route path={ROUTES.HOME}           element={<HomePage />} />
                <Route path={ROUTES.TOOLS}          element={<ToolsPage />} />
                <Route path={ROUTES.TOOL_DETAIL}    element={<ToolDetailPage />} />
                <Route path={ROUTES.SUPPORT}        element={<PricingPage />} />
                <Route path={ROUTES.ABOUT}          element={<AboutPage />} />
                <Route path={ROUTES.DEVELOPER}      element={<DeveloperPage />} />
                <Route path={ROUTES.PRIVACY}        element={<PrivacyPage />} />
                <Route path={ROUTES.SECURITY}       element={<SecurityPage />} />
                <Route path={ROUTES.TERMS}          element={<TermsPage />} />
                <Route path={ROUTES.LICENSE}        element={<LicensePage />} />
                <Route path={ROUTES.LOGIN}          element={<AuthPage initialMode="login" />} />
                <Route path={ROUTES.SIGNUP}         element={<AuthPage initialMode="signup" />} />
                <Route path={ROUTES.RESET}          element={<AuthPage initialMode="forgot-password" />} />
                <Route path={ROUTES.PROFILE}        element={<ProfilePage />} />
                <Route path={ROUTES.PROJECTS}       element={<ProjectsPage />} />
                <Route path={ROUTES.PROJECT_DETAIL} element={<ProjectDetailPage />} />
                <Route path="/__/auth/*"            element={null} />
                <Route path="/500"                  element={<ServerErrorPage />} />
                <Route path="*"                     element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </main>
          {!isToolView && <Footer />}
        </div>
      </ErrorBoundary>
    </>
  );
}

export default App;
