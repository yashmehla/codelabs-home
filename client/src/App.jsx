import React, { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import CyberLaserCanvas from './components/CyberLaserCanvas';
import RoofSnowOverlay from './components/RoofSnowOverlay';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CommandPalette from './components/CommandPalette';
import ScrollToTop from './components/ScrollToTop';
import { initPointerSpotlight, initScrollReveals } from './utils/modernEffects';
import Home from './pages/Home';

// Route-level code splitting keeps heavy secondary views (e.g. Quill in AdminDashboard) off initial load
const Domains = lazy(() => import('./pages/Domains'));
const Members = lazy(() => import('./pages/Members'));
const Events = lazy(() => import('./pages/Events'));
const NewsIndex = lazy(() => import('./pages/NewsIndex'));
const ArticleView = lazy(() => import('./pages/ArticleView'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const VerifyCertificate = lazy(() => import('./pages/VerifyCertificate'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  const location = useLocation();

  useEffect(() => {
    return initPointerSpotlight();
  }, []);

  useEffect(() => {
    const cleanup = initScrollReveals();
    return cleanup;
  }, [location.pathname]);

  return (
    <div className="app-layout">
      {/* First-Visit Animated SVG Barcode Preloader */}
      <Preloader />

      {/* Scroll restoration on every navigation */}
      <ScrollToTop />

      {/* Hardware-tuned Ambient Winter Snowfall */}
      <CyberLaserCanvas />

      {/* Global Quick Command Palette (Cmd+K / Ctrl+K) */}
      <CommandPalette />

      {/* Primary Sticky Navigation with Integrated Ticker & Scroll Progress Beam */}
      <Navbar />

      {/* Dynamic Route View + Zero-Lag Composited Roof Snow */}
      <div className="main-content-wrapper">
        <RoofSnowOverlay routeKey={location.pathname} />
        <Suspense fallback={<div style={{ minHeight: '72vh' }} aria-hidden="true" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/domains" element={<Domains />} />
            <Route path="/members" element={<Members />} />
            <Route path="/events" element={<Events />} />
            <Route path="/news" element={<NewsIndex />} />
            <Route path="/news/:id" element={<ArticleView />} />
            <Route path="/verify" element={<VerifyCertificate />} />
            <Route path="/verify/:certId" element={<VerifyCertificate />} />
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
