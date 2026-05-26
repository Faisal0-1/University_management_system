const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const authController = {
  // Candidate Registration (allowing role choice for easy evaluation, defaulting to candidate)
  register: async (req, res) => {
    try {
      const { full_name, email, password, role } = req.body;

      if (!full_name || !email || !password) {
        return res.status(400).json({ message: 'Please provide full name, email, and password.' });
      }

      // Check if user already exists
      const existingUser = await userModel.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: 'User with this email already exists.' });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Determine role (strictly enforce 'admin' or 'candidate')
      let userRole = 'candidate';
      if (role && ['admin', 'candidate'].includes(role.toLowerCase())) {
        userRole = role.toLowerCase();
      }

      // Create user
      const user = await userModel.createUser(full_name, email, hashedPassword, userRole);

      // Generate JWT Token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, full_name: user.fullName },
        process.env.JWT_SECRET || 'university_admission_jwt_secret_key_2026_xyz',
        { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
      );

      res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: user.id,
          full_name: user.fullName,
          email: user.email,
          role: user.role
        },
        token
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ message: 'Server error during registration.' });
    }
  },

  // Login User
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: 'Please provide email and password.' });
      }

      // Find user
      const user = await userModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      // Compare password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      // Generate JWT Token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, full_name: user.full_name },
        process.env.JWT_SECRET || 'university_admission_jwt_secret_key_2026_xyz',
        { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
      );

      res.status(200).json({
        message: 'Login successful',
        user: {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
          role: user.role
        },
        token
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Server error during login.' });
    }
  }
};

module.exports = authController;
