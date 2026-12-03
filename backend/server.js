require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');

const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');
const mongoose = require('mongoose');

// Pre-register Mongoose models to prevent MissingSchemaError
require('./models/User');
require('./models/Course');
require('./models/Subject');
require('./models/Lesson');
require('./models/Enrollment');
require('./models/Exam');
require('./models/Result');
require('./models/StudyMaterial');
require('./models/Notification');
require('./models/Document');
require('./models/Syllabus');
require('./models/AnalysisReport');
require('./models/StudyTask');
require('./models/SavedNote');
require('./models/PracticeSession');
require('./models/TopicMastery');
require('./models/Assignment');
require('./models/Certificate');

// Route imports
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const courseRoutes = require('./routes/courses');
const examRoutes = require('./routes/exams');
const aiRoutes = require('./routes/ai');
const materialRoutes = require('./routes/materials');
const communityRoutes = require('./routes/community');
const notificationRoutes = require('./routes/notifications');
const documentRoutes = require('./routes/documents');
const syllabiRoutes = require('./routes/syllabi');
const plannerRoutes = require('./routes/planner');
const notesRoutes = require('./routes/notes');
const subjectNotesRoutes = require('./routes/subjectNotes');
const dsaRoutes = require('./routes/dsa');
const practiceRoutes = require('./routes/practice');
const assignmentRoutes = require('./routes/assignments');
const certificateRoutes = require('./routes/certificates');

const app = express();
const server = http.createServer(app);

// ── Socket.IO Setup ──────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: (origin, callback) => callback(null, true),
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

const onlineUsers = new Map();

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on('user:join', (userId) => {
    onlineUsers.set(userId, socket.id);
    socket.userId = userId;
    io.emit('users:online', Array.from(onlineUsers.keys()));
  });

  socket.on('message:send', async (data) => {
    const { conversationId, recipientId, message } = data;
    const recipientSocket = onlineUsers.get(recipientId);
    if (recipientSocket) {
      io.to(recipientSocket).emit('message:receive', { conversationId, message });
    }
  });

  socket.on('typing:start', ({ conversationId, recipientId }) => {
    const recipientSocket = onlineUsers.get(recipientId);
    if (recipientSocket) io.to(recipientSocket).emit('typing:start', { conversationId, userId: socket.userId });
  });

  socket.on('typing:stop', ({ conversationId, recipientId }) => {
    const recipientSocket = onlineUsers.get(recipientId);
    if (recipientSocket) io.to(recipientSocket).emit('typing:stop', { conversationId });
  });

  socket.on('room:join', (roomId) => socket.join(roomId));
  socket.on('room:message', (data) => {
    io.to(data.roomId).emit('room:message', data);
  });

  socket.on('disconnect', () => {
    if (socket.userId) {
      onlineUsers.delete(socket.userId);
      io.emit('users:online', Array.from(onlineUsers.keys()));
    }
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

// Make io accessible in routes
app.set('io', io);

// ── Database ──────────────────────────────────────────────────────────────────
connectDB();

// ── Security Middleware ───────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false,
}));

// ── CORS Configuration (Supports Localhost, Vercel, Render & Custom Domains) ─
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
];
if (process.env.FRONTEND_URL) {
  process.env.FRONTEND_URL.split(',').forEach((u) => {
    if (u.trim()) allowedOrigins.push(u.trim().replace(/\/$/, ''));
  });
}

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const cleanOrigin = origin.replace(/\/$/, '');
    if (
      allowedOrigins.includes(cleanOrigin) ||
      cleanOrigin.endsWith('.vercel.app') ||
      cleanOrigin.endsWith('.onrender.com') ||
      cleanOrigin.includes('localhost') ||
      cleanOrigin.includes('127.0.0.1')
    ) {
      return callback(null, true);
    }
    // Dynamic reflection ensures client with credentials can communicate safely
    callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
}));

// Rate Limiting
const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 1000,
  message: { success: false, message: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Dedicated limiter for auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many authentication attempts. Please try again in a few minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/auth/', authLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static file serving for local uploads fallback
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// NoSQL injection prevention
app.use(mongoSanitize());

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  const dbStateMap = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  res.status(200).json({
    success: true,
    message: 'EduNexa API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    database: dbStateMap[mongoose.connection.readyState] || 'unknown',
    databaseConnected: mongoose.connection.readyState === 1,
    aiConfigured: !!(process.env.GROQ_API_KEY || '').trim(),
    aiProvider: (process.env.AI_PROVIDER || 'groq').trim(),
    emailConfigured: !!process.env.EMAIL_USER,
    storageConfigured: !!process.env.CLOUDINARY_CLOUD_NAME,
  });
});

// Database readiness check for API routes (except /api/health)
app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();
  if (mongoose.connection.readyState !== 1 && mongoose.connection.readyState !== 2) {
    return res.status(503).json({
      success: false,
      message: 'Database is currently connecting or not configured. Please ensure MONGODB_URI is set in your Render Environment Variables.',
    });
  }
  next();
});

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/syllabi', syllabiRoutes);
app.use('/api/planner', plannerRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/subject-notes', subjectNotesRoutes);
app.use('/api/dsa', dsaRoutes);
app.use('/api/practice', practiceRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/certificates', certificateRoutes);

// ── Production Frontend Serving ──────────────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  const frontendDist = path.join(__dirname, '../frontend/dist');
  app.use(express.static(frontendDist));
  
  // All remaining non-API GET requests serve the React frontend index.html
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// 404 for unhandled API requests
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: `API route ${req.originalUrl} not found.` });
});

// Global Error Handler
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  const emailProvider = process.env.EMAIL_PROVIDER || (process.env.RESEND_API_KEY ? 'resend' : (process.env.EMAIL_USER ? 'nodemailer' : 'none'));
  const emailStatus = emailProvider === 'resend'
    ? (process.env.RESEND_API_KEY ? '✅ Resend (HTTPS API)' : '⚠️  Resend selected but RESEND_API_KEY not set')
    : emailProvider === 'nodemailer'
    ? (process.env.EMAIL_USER ? '✅ Gmail SMTP' : '⚠️  Nodemailer selected but EMAIL_USER not set')
    : '⚠️  No email provider configured (set RESEND_API_KEY in Render)';

  const aiModel = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
  console.log(`\n🚀 EduNexa Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🤖 AI (Groq - ${aiModel}): ${process.env.GROQ_API_KEY ? '✅ Configured' : '⚠️  Not configured (set GROQ_API_KEY)'}`);
  console.log(`📁 Cloudinary: ${process.env.CLOUDINARY_CLOUD_NAME ? '✅ Configured' : '⚠️  Not configured'}`);
  console.log(`📧 Email: ${emailStatus}\n`);
});

module.exports = { app, server, io };

