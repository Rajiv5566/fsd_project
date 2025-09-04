import Location from '../models/Location.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// @desc    Get all locations with filtering, sorting, and pagination
// @route   GET /api/locations
// @access  Public
export const getLocations = asyncHandler(async (req, res) => {
  const {
    category,
    search,
    sort = '-createdAt',
    page = 1,
    limit = 10,
    lat,
    lng,
    radius = 10000 // 10km default
  } = req.query;

  // Build query
  let query = { status: 'approved' };

  // Category filter
  if (category && category !== 'All') {
    query.category = category;
  }

  // Text search
  if (search) {
    query.$text = { $search: search };
  }

  // Geospatial search
  if (lat && lng) {
    query['location.coordinates'] = {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [parseFloat(lng), parseFloat(lat)]
        },
        $maxDistance: parseInt(radius)
      }
    };
  }

  // Sort options
  let sortOption = {};
  switch (sort) {
    case 'popular':
      sortOption = { 'votes.upvotes': -1 };
      break;
    case 'rating':
      sortOption = { 'rating.average': -1 };
      break;
    case 'recent':
      sortOption = { createdAt: -1 };
      break;
    case 'name':
      sortOption = { name: 1 };
      break;
    default:
      sortOption = { createdAt: -1 };
  }

  // Execute query with pagination
  const locations = await Location.find(query)
    .populate('author', 'username avatar')
    .sort(sortOption)
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .select('-votes.upvotes.user -votes.downvotes.user'); // Don't send user IDs in votes

  // Get total count for pagination
  const total = await Location.countDocuments(query);

  // Add computed fields
  const locationsWithStats = locations.map(location => ({
    ...location.toObject(),
    upvoteCount: location.upvoteCount,
    downvoteCount: location.downvoteCount,
    netVotes: location.netVotes,
    primaryImage: location.primaryImage
  }));

  res.json({
    success: true,
    count: locations.length,
    total,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit)
    },
    data: { locations: locationsWithStats }
  });
});

// @desc    Get single location by ID
// @route   GET /api/locations/:id
// @access  Public
export const getLocation = asyncHandler(async (req, res) => {
  const location = await Location.findById(req.params.id)
    .populate('author', 'username avatar joinedDate stats')
    .populate('reviews.user', 'username avatar');

  if (!location) {
    return res.status(404).json({
      success: false,
      message: 'Location not found'
    });
  }

  // Increment visit count
  location.visitCount += 1;
  await location.save();

  // Add computed fields
  const locationData = {
    ...location.toObject(),
    upvoteCount: location.upvoteCount,
    downvoteCount: location.downvoteCount,
    netVotes: location.netVotes,
    primaryImage: location.primaryImage
  };

  res.json({
    success: true,
    data: { location: locationData }
  });
});

// @desc    Create new location
// @route   POST /api/locations
// @access  Private
export const createLocation = asyncHandler(async (req, res) => {
  const {
    name,
    category,
    location,
    description,
    tips,
    tags,
    images
  } = req.body;

  // Create location
  const newLocation = await Location.create({
    name,
    category,
    location,
    description,
    tips,
    tags,
    images: images || [],
    author: req.user.id
  });

  // Update user stats
  await User.findByIdAndUpdate(req.user.id, {
    $inc: { 'stats.locationsAdded': 1 }
  });

  // Populate author info
  await newLocation.populate('author', 'username avatar');

  res.status(201).json({
    success: true,
    message: 'Location created successfully',
    data: { location: newLocation }
  });
});

// @desc    Update location
// @route   PUT /api/locations/:id
// @access  Private (Owner or Admin)
export const updateLocation = asyncHandler(async (req, res) => {
  let location = await Location.findById(req.params.id);

  if (!location) {
    return res.status(404).json({
      success: false,
      message: 'Location not found'
    });
  }

  // Check ownership
  if (location.author.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this location'
    });
  }

  location = await Location.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  }).populate('author', 'username avatar');

  res.json({
    success: true,
    message: 'Location updated successfully',
    data: { location }
  });
});

// @desc    Delete location
// @route   DELETE /api/locations/:id
// @access  Private (Owner or Admin)
export const deleteLocation = asyncHandler(async (req, res) => {
  const location = await Location.findById(req.params.id);

  if (!location) {
    return res.status(404).json({
      success: false,
      message: 'Location not found'
    });
  }

  // Check ownership
  if (location.author.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to delete this location'
    });
  }

  await location.deleteOne();

  // Update user stats
  await User.findByIdAndUpdate(location.author, {
    $inc: { 'stats.locationsAdded': -1 }
  });

  res.json({
    success: true,
    message: 'Location deleted successfully'
  });
});

// @desc    Vote on location (upvote/downvote)
// @route   POST /api/locations/:id/vote
// @access  Private
export const voteLocation = asyncHandler(async (req, res) => {
  const { type } = req.body; // 'upvote' or 'downvote'
  const location = await Location.findById(req.params.id);

  if (!location) {
    return res.status(404).json({
      success: false,
      message: 'Location not found'
    });
  }

  const userId = req.user.id;

  // Remove existing vote if any
  location.votes.upvotes = location.votes.upvotes.filter(
    vote => vote.user.toString() !== userId
  );
  location.votes.downvotes = location.votes.downvotes.filter(
    vote => vote.user.toString() !== userId
  );

  // Add new vote
  if (type === 'upvote') {
    location.votes.upvotes.push({ user: userId });
  } else if (type === 'downvote') {
    location.votes.downvotes.push({ user: userId });
  }

  await location.save();

  res.json({
    success: true,
    message: `Location ${type}d successfully`,
    data: {
      upvoteCount: location.upvoteCount,
      downvoteCount: location.downvoteCount,
      netVotes: location.netVotes
    }
  });
});

// @desc    Add review to location
// @route   POST /api/locations/:id/reviews
// @access  Private
export const addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const location = await Location.findById(req.params.id);

  if (!location) {
    return res.status(404).json({
      success: false,
      message: 'Location not found'
    });
  }

  // Check if user already reviewed
  const existingReview = location.reviews.find(
    review => review.user.toString() === req.user.id
  );

  if (existingReview) {
    return res.status(400).json({
      success: false,
      message: 'You have already reviewed this location'
    });
  }

  // Add review
  location.reviews.push({
    user: req.user.id,
    rating,
    comment
  });

  // Update rating average
  const totalRating = location.reviews.reduce((acc, review) => acc + review.rating, 0);
  location.rating.average = totalRating / location.reviews.length;
  location.rating.count = location.reviews.length;

  await location.save();

  // Populate the new review
  await location.populate('reviews.user', 'username avatar');

  res.status(201).json({
    success: true,
    message: 'Review added successfully',
    data: { location }
  });
});

// @desc    Get user's locations
// @route   GET /api/locations/user/:userId
// @access  Public
export const getUserLocations = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const locations = await Location.find({ 
    author: req.params.userId,
    status: 'approved'
  })
    .populate('author', 'username avatar')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Location.countDocuments({ 
    author: req.params.userId,
    status: 'approved'
  });

  res.json({
    success: true,
    count: locations.length,
    total,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit)
    },
    data: { locations }
  });
});
