const express = require('express');
const router = express.Router();

// Import the controller functions
const { 
  getNotes, 
  createNote, 
  updateNote, 
  deleteNote 
} = require('../controllers/noteController');

// Import your custom security middleware
const { protect } = require('../middleware/authMiddleware');

/**
 * --- 🛡️ PROTECTED NOTE ROUTES ---
 * All routes below require a valid JWT token in the header
 * (Authorization: Bearer <token>)
 */

// Route: /api/notes
// GET: Fetch all notes for the logged-in user
// POST: Create a new note
router.route('/')
  .get(protect, getNotes)
  .post(protect, createNote);

// Route: /api/notes/:id
// PUT: Update an existing note
// DELETE: Remove a note from the vault
router.route('/:id')
  .put(protect, updateNote)
  .delete(protect, deleteNote);

module.exports = router;