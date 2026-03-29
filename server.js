const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
require('dotenv').config();

// Route Imports
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');
const noteRoutes = require('./routes/noteRoutes');
const quizRoutes = require('./routes/quizRoutes');
const taskRoutes = require('./routes/taskRoutes');

connectDB();
const app = express();

app.use(helmet());

// --- 🛡️ HACKATHON CORS FIX ---
// This allows ANY frontend port to connect without being blocked
app.use(cors({
  origin: true, 
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"]
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- 🔍 REQUEST LOGGER ---
app.use((req, res, next) => {
  console.log(`${new Date().toLocaleTimeString()} - ${req.method} request to ${req.url}`);
  next();
});

// --- MAIN ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api', quizRoutes);
app.use('/api/tasks', taskRoutes);

// --- 🚨 CATCH-ALL ERROR HANDLER ---
app.use((err, req, res, next) => {
  console.error("🔥 FATAL BACKEND ERROR:", err.stack);
  res.status(500).json({ 
    success: false, 
    message: "Learnova Engine encountered an internal error.",
    error: err.message 
  });
});

// --- 🚀 START SERVER ---
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 Learnova Backend Active on Port ${PORT}`);
  if (!process.env.GEMINI_API_KEY) {
    console.log("⚠️ WARNING: GEMINI_API_KEY is missing from .env file!");
  }
});

server.timeout = 120000;