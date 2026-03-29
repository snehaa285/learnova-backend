const express = require('express');
const router = express.Router();
const multer = require('multer');
const { generateQuiz } = require('../controllers/quizController');

// --- MULTER CONFIGURATION ---
// We limit the file size to 5MB to prevent the server from crashing 
// during the live demo if a huge PDF is uploaded.
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } 
});

// --- ROUTE DEFINITION ---
// Route: POST /api/generate-quiz
// 'file' must match the key used in your frontend FormData
router.post('/generate-quiz', upload.single('file'), (req, res, next) => {
    // 💡 Pro-Tip: Add a console log here to see if the request 
    // actually hits the backend during your demo.
    console.log(">>> Quiz Request Received for topic:", req.body.topic);
    next();
}, generateQuiz);

module.exports = router;