import express from 'express';
import {
  getLocations,
  getLocation,
  createLocation,
  updateLocation,
  deleteLocation,
  voteLocation,
  addReview,
  getUserLocations
} from '../controllers/locationController.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { 
  validateLocationCreation,
  validateReview 
} from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.get('/', optionalAuth, getLocations);
router.get('/user/:userId', getUserLocations);
router.get('/:id', optionalAuth, getLocation);

// Protected routes
router.post('/', authenticate, validateLocationCreation, createLocation);
router.put('/:id', authenticate, updateLocation);
router.delete('/:id', authenticate, deleteLocation);
router.post('/:id/vote', authenticate, voteLocation);
router.post('/:id/reviews', authenticate, validateReview, addReview);

export default router;
