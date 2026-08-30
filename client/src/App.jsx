import React from 'react';
import { Routes, Route } from 'react-router-dom';
import CyberLaserCanvas from './components/CyberLaserCanvas';
import AnnouncementTicker from './components/AnnouncementTicker';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Domains from './pages/Domains';
import Members from './pages/Members';
import Events from './pages/Events';
import NewsIndex from './pages/NewsIndex';
import ArticleView from './pages/ArticleView';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <div className="app-layout">
      {/* 60FPS Cyber Laser Grid Background */}
      <CyberLaserCanvas />

      {/* Top Announcements Bar */}
      <AnnouncementTicker />

      {/* Primary Sticky Navigation */}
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
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/news/admin" element={<AdminDashboard />} />
        </Routes>
      </div>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
