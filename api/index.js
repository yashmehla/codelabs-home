const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('../server/config/db');

dotenv.config();

const app = express();

// Connect to MongoDB Atlas
connectDB();

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-key']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Mount REST API Routes
app.use('/api/articles', require('../server/routes/articleRoutes'));
app.use('/api/members', require('../server/routes/memberRoutes'));
app.use('/api/events', require('../server/routes/eventRoutes'));
app.use('/api/certificates', require('../server/routes/certificateRoutes'));

app.get('/api/health', async (req, res) => {
  let dbStatus = 'disconnected';
  try {
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.admin().ping();
      dbStatus = 'connected';
    } else if (mongoose.connection.readyState === 2) {
      dbStatus = 'connecting';
    }
  } catch (e) {
    dbStatus = `error: ${e.message}`;
  }

  res.json({
    status: 'online',
    database: dbStatus,
    platform: 'Vercel Serverless',
    service: 'CodeLABS JMIT API',
    githubOrg: process.env.GITHUB_ORG_URL || 'https://github.com/codelabs-club'
  });
});

module.exports = app;
