const Note = require('../models/Note');

// @desc    Get all notes for the logged-in user
// @route   GET /api/notes
const getNotes = async (req, res) => {
  try {
    // Finds notes belonging only to the user ID provided by your 'protect' middleware
    const notes = await Note.find({ user: req.user.id }).sort({ updatedAt: -1 });
    res.json(notes);
  } catch (error) {
    console.error("🔥 FETCH ERROR:", error);
    res.status(500).json({ message: "Failed to fetch notes from terminal" });
  }
};

// @desc    Create a new study note
// @route   POST /api/notes
const createNote = async (req, res) => {
  try {
    const { title, content, category } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: "Please provide both a title and content" });
    }

    const note = await Note.create({
      title,
      content,
      category: category || 'General',
      user: req.user.id // Links note to the specific user account
    });

    res.status(201).json(note);
  } catch (error) {
    console.error("🔥 CREATE ERROR:", error);
    res.status(500).json({ message: "Failed to save note to Vault" });
  }
};

// @desc    Update an existing note (Optional but recommended for auto-save)
// @route   PUT /api/notes/:id
const updateNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) return res.status(404).json({ message: "Note not found" });

    // Security check: Verify ownership
    if (note.user.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized to edit this note" });
    }

    const updatedNote = await Note.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true } // Returns the newly updated document
    );

    res.json(updatedNote);
  } catch (error) {
    console.error("🔥 UPDATE ERROR:", error);
    res.status(500).json({ message: "Failed to update note" });
  }
};

// @desc    Delete a specific note
// @route   DELETE /api/notes/:id
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    
    if (!note) return res.status(404).json({ message: "Note not found" });

    // Security check: Verify ownership
    if (note.user.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized to delete this note" });
    }

    await note.deleteOne();
    res.json({ message: "Note removed from Vault", id: req.params.id });
  } catch (error) {
    console.error("🔥 DELETE ERROR:", error);
    res.status(500).json({ message: "Internal server error during deletion" });
  }
};

module.exports = { 
  getNotes, 
  createNote, 
  updateNote, // Added for full CRUD support
  deleteNote 
};