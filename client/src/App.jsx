import React from 'react';
import { Routes, Route } from 'react-router-dom';
import CyberLaserCanvas from './components/CyberLaserCanvas';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CommandPalette from './components/CommandPalette';
import ScrollToTop from './components/ScrollToTop';

import Home from './pages/Home';
import Domains from './pages/Domains';
import Members from './pages/Members';
import Events from './pages/Events';
import NewsIndex from './pages/NewsIndex';
import ArticleView from './pages/ArticleView';
import AdminDashboard from './pages/AdminDashboard';
import VerifyCertificate from './pages/VerifyCertificate';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <div className="app-layout">
      {/* Scroll restoration on every navigation */}
      <ScrollToTop />

      {/* 60FPS Cyber Laser Grid Background */}
      <CyberLaserCanvas />

      {/* Global Quick Command Palette (Cmd+K / Ctrl+K) */}
      <CommandPalette />

      {/* Primary Sticky Navigation with Integrated Ticker */}
      <Navbar />

      {/* Dynamic Route View */}
      <div className="main-content-wrapper">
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
      </div>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
