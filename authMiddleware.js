const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * @desc    Middleware to protect routes - checks for a valid JWT token
 */
const protect = async (req, res, next) => {
  let token;

  // 1. Check if the Authorization header exists and follows the 'Bearer <token>' pattern
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // 2. Extract the token from the header
      token = req.headers.authorization.split(' ')[1];

      if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured');
      }

      // 3. Verify the token using the secret from your .env file
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 4. Find the user associated with this token (excluding the password field)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      // 5. Success! Move to the next function (Controller)
      return next();

    } catch (error) {
      console.error("🚨 AUTH ERROR:", error.message);
      // If the token is expired or tampered with
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  // 6. If the request arrived without any token at all
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

module.exports = { protect };
