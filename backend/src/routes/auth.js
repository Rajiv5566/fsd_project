import express from 'express';
import {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  changePassword,
  refreshToken
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { 
  validateUserRegistration,
  validateUserLogin 
} from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.post('/register', validateUserRegistration, registerUser);
router.post('/login', validateUserLogin, loginUser);

// Protected routes
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.put('/change-password', authenticate, changePassword);
router.post('/refresh', authenticate, refreshToken);

export default router;
