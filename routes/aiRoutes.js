const express = require('express');
const router = express.Router();

// 1. Import BOTH functions from the controller
const { chatWithAI, generateQuiz } = require('../controllers/aiController');

// 2. Import your security check
const { protect } = require('../middleware/authMiddleware'); 

// --- THE ROUTES ---
// Route for the Chatbot
router.post('/chat', protect, chatWithAI);

// Route for the AI Mock Tests (THIS WAS MISSING!) 🚀
router.post('/generate', protect, generateQuiz); 

module.exports = router;