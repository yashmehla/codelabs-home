import React, { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import CyberLaserCanvas from './components/CyberLaserCanvas';
import RoofSnowOverlay from './components/RoofSnowOverlay';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CommandPalette from './components/CommandPalette';
import ScrollToTop from './components/ScrollToTop';
import { initPointerSpotlight, initScrollReveals } from './utils/modernEffects';

import Home from './pages/Home';
import Domains from './pages/Domains';
import Members from './pages/Members';
import Events from './pages/Events';
import NewsIndex from './pages/NewsIndex';
import ArticleView from './pages/ArticleView';
import VerifyCertificate from './pages/VerifyCertificate';
import Legal from './pages/Legal';
import NotFound from './pages/NotFound';

// Keep heavy Quill-based admin portal lazy-loaded while public pages switch instantaneously
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

export default function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname === '/admin' || location.pathname === '/news/admin';
  const isVerifyRoute = location.pathname === '/verify' || location.pathname.startsWith('/verify/');
  const isLegalRoute = location.pathname === '/legal' || location.pathname.startsWith('/legal/');
  const disableSnow = isAdminRoute || isVerifyRoute || isLegalRoute;

  useEffect(() => {
    if (isAdminRoute) return undefined;
    return initPointerSpotlight();
  }, [isAdminRoute]);

  useEffect(() => {
    const cleanup = initScrollReveals();
    return cleanup;
  }, [location.pathname]);

  return (
    <div
      className="app-layout"
      style={
        isAdminRoute
          ? { background: '#09090b', color: '#fafafa' }
          : isLegalRoute
            ? { background: '#14161b', color: '#f4f4f6' }
            : undefined
      }
    >
      {/* First-Visit Animated SVG Barcode Preloader */}
      {!isAdminRoute && <Preloader />}

      {/* Scroll restoration on every navigation */}
      <ScrollToTop />

      {/* Hardware-tuned Ambient Winter Snowfall (disabled on /admin and /verify) */}
      {!disableSnow && <CyberLaserCanvas />}

      {/* Global Quick Command Palette (Cmd+K / Ctrl+K) */}
      <CommandPalette />

      {/* Primary Sticky Navigation with Integrated Ticker & Scroll Progress Beam */}
      <Navbar />

      {/* Dynamic Route View + Zero-Lag Composited Roof Snow */}
      <div className="main-content-wrapper">
        {!disableSnow && <RoofSnowOverlay routeKey={location.pathname} />}
        <Suspense fallback={<div style={{ minHeight: '72vh' }} aria-hidden="true" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/domains" element={<Domains />} />
            <Route path="/members" element={<Members />} />
            <Route path="/leadership" element={<Navigate to="/members" replace />} />
            <Route path="/events" element={<Events />} />
            <Route path="/news" element={<NewsIndex />} />
            <Route path="/news/:id" element={<ArticleView />} />
            <Route path="/verify" element={<VerifyCertificate />} />
            <Route path="/verify/:certId" element={<VerifyCertificate />} />
            <Route path="/legal" element={<Legal />} />
            <Route path="/legal/:section" element={<Legal />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/news/admin" element={<AdminDashboard />} />

            {/* Custom 404 Catch-All Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
