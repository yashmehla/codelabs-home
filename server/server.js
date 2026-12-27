const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

const app = express();

// Connect to MongoDB Database
connectDB();

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-key']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const {
  agentRouter,
  handleAgentVerify,
  handleAgentEvents,
  handleAgentMembers,
  hasAgentKeyParam
} = require('./routes/agentRoutes');

// Agent/Automation Plain-Text Key-Protected Endpoints
app.use('/api/agent', agentRouter);
app.get('/api/verify', handleAgentVerify);
app.get('/api/verify/:certId', handleAgentVerify);
app.get('/api/events', (req, res, next) => {
  if (hasAgentKeyParam(req)) return handleAgentEvents(req, res);
  return next();
});
app.get('/api/members', (req, res, next) => {
  if (hasAgentKeyParam(req)) return handleAgentMembers(req, res);
  return next();
});

// REST API Routes
app.use('/api/admin', require('./routes/authRoutes'));
app.use('/api/articles', require('./routes/articleRoutes'));
app.use('/api/members', require('./routes/memberRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/certificates', require('./routes/certificateRoutes'));
app.use('/api/site-config', require('./routes/siteConfigRoutes'));

// Health check endpoint (Used by UptimeRobot to keep server & Atlas connection alive)
app.get('/api/health', async (req, res) => {
  let dbStatus = 'disconnected';
  try {
    await connectDB();
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState === 1) {
      dbStatus = 'connected';
    } else if (mongoose.connection.readyState === 2) {
      dbStatus = 'connecting';
    }
  } catch (e) {
    dbStatus = `error: ${e.message}`;
  }

  res.status(dbStatus === 'connected' ? 200 : 200).json({
    status: 'online',
    database: dbStatus,
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    service: 'CodeLABS JMIT API',
    githubOrg: process.env.GITHUB_ORG_URL || 'https://github.com/thecodelabsorg'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[CodeLABS Server] Express running on port ${PORT}`);
  console.log(`[CodeLABS Server] GitHub Org: ${process.env.GITHUB_ORG_URL || 'https://github.com/thecodelabsorg'}`);
});
