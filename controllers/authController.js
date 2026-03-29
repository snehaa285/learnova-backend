const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'hackathon_super_secret', { expiresIn: '30d' });
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all fields.' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    const user = await User.create({ name, email, password });

    res.status(201).json({
      success: true,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("🔥 REGISTRATION ERROR:", error);
    res.status(500).json({ success: false, message: 'Server failed to register user.', error: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({
        success: true,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
  } catch (error) {
    console.error("🔥 LOGIN ERROR:", error);
    res.status(500).json({ success: false, message: 'Server failed to log in.', error: error.message });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'There is no user with that email.' });
    }

    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'Reset link generated successfully.',
      demo_reset_link: `http://localhost:5173/reset-password/${resetToken}`
    });
  } catch (error) {
    console.error("🔥 FORGOT PASSWORD ERROR:", error);
    res.status(500).json({ success: false, message: 'Failed to process password reset.' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const resetPasswordToken = crypto.createHash('sha256').update(req.params.resettoken).digest('hex');
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired token.' });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful!',
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error("🔥 RESET PASSWORD ERROR:", error);
    res.status(500).json({ success: false, message: 'Failed to reset password.' });
  }
};

const googleLogin = async (req, res) => {
  try {
    const { email, name, uid } = req.body;
    if (!email || !uid) {
      return res.status(400).json({ success: false, message: 'Google UID and email are required.' });
    }

    const password = `google_${uid}`;

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name: name || 'Learnova User',
        email,
        password,
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token,
    });
  } catch (error) {
    console.error('🔥 GOOGLE LOGIN ERROR:', error);
    return res.status(500).json({ success: false, message: 'Google login failed.', error: error.message });
  }
};

module.exports = { registerUser, loginUser, forgotPassword, resetPassword, googleLogin };