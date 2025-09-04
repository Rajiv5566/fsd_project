import React, { useState, createContext, useContext, useEffect, useRef } from 'react';
import { MapPin, Plus, Star, User, Search, Menu, X, Navigation, Heart, MessageCircle, TrendingUp, Filter, Camera, Upload, Award, Clock, ThumbsUp, ThumbsDown, Send, UserCircle, Shield } from 'lucide-react';
import { apiService, type Location as ApiLocation, type User as ApiUser } from './services/api';

// Types
interface Location {
  _id: string;
  name: string;
  category: string;
  location: {
    address: string;
    city: string;
    state: string;
    country: string;
    coordinates: [number, number];
  } | string; // Support both API format and legacy format
  rating: {
    average: number;
    count: number;
  } | number; // Support both API format and legacy format
  reviews: any[] | number; // Support both API format and legacy format
  upvotes?: number;
  downvotes?: number;
  upvoteCount?: number;
  downvoteCount?: number;
  netVotes?: number;
  description: string;
  image?: string;
  primaryImage?: string;
  author: {
    _id: string;
    username: string;
    avatar?: string;
  } | string; // Support both API format and legacy format
  dateAdded?: string;
  createdAt?: string;
  tips?: string;
  tags: string[];
  images?: Array<{
    url: string;
    caption?: string;
    isPrimary: boolean;
  }> | string[];
  isVerified?: boolean;
}

interface AppContextType {
  locations: Location[];
  setLocations: React.Dispatch<React.SetStateAction<Location[]>>;
  addLocation: (location: Location) => void;
  updateLocationUpvotes: (locationId: string, increment: boolean) => void;
  currentView: string;
  setCurrentView: React.Dispatch<React.SetStateAction<string>>;
  currentUser: ApiUser | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<ApiUser | null>>;
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  fetchLocations: (params?: any) => Promise<void>;
  voteLocation: (locationId: string, type: 'upvote' | 'downvote') => Promise<void>;
}

// Context for global state management
const AppContext = createContext<AppContextType | undefined>(undefined);

const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

// Sample data for demonstration (with coordinates and enhanced data)
const sampleLocations: Location[] = [
  {
    id: 1,
    name: "Sunset Beach Cafe",
    category: "Restaurant",
    location: "Goa, India",
    coordinates: [15.2993, 74.1240],
    rating: 4.5,
    reviews: 23,
    upvotes: 156,
    downvotes: 12,
    description: "Amazing seafood with a perfect sunset view. The fish curry is absolutely divine and the view during golden hour is unmatched!",
    image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=300&fit=crop",
    author: "TravelExplorer23",
    dateAdded: "2024-01-15",
    tips: "Visit during sunset for the best experience. Try the prawn curry!",
    tags: ["seafood", "sunset", "romantic", "beachside"]
  },
  {
    id: 2,
    name: "Mountain Trail Viewpoint",
    category: "Adventure",
    location: "Himachal Pradesh, India",
    coordinates: [31.1048, 77.1734],
    rating: 4.8,
    reviews: 15,
    upvotes: 234,
    downvotes: 8,
    description: "Breathtaking views after a moderate hike. Perfect for photography and meditation. The trek takes about 2 hours but it's totally worth it!",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
    author: "MountainSeeker",
    dateAdded: "2024-01-10",
    tips: "Start early morning to avoid crowds. Carry water and snacks!",
    tags: ["hiking", "photography", "mountains", "nature"]
  },
  {
    id: 3,
    name: "Heritage Palace Hotel",
    category: "Accommodation",
    location: "Jaipur, Rajasthan, India",
    coordinates: [26.9124, 75.7873],
    rating: 4.2,
    reviews: 45,
    upvotes: 89,
    downvotes: 5,
    description: "Traditional architecture with modern amenities. The courtyard breakfast is spectacular and the staff is incredibly welcoming.",
    image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop",
    author: "CultureLover",
    dateAdded: "2024-01-20",
    tips: "Book the heritage suite for the full experience. Don't miss the rooftop dinner!",
    tags: ["heritage", "luxury", "culture", "royal"]
  },
  {
    id: 4,
    name: "Street Food Paradise",
    category: "Restaurant",
    location: "Delhi, India",
    coordinates: [28.6139, 77.2090],
    rating: 4.6,
    reviews: 67,
    upvotes: 312,
    downvotes: 18,
    description: "Best chaat and golgappa in the city! This hidden gem serves authentic Delhi street food that locals have been enjoying for decades.",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=300&fit=crop",
    author: "FoodieDelhi",
    dateAdded: "2024-01-25",
    tips: "Go hungry! Try the aloo tikki and fresh lassi. Cash only!",
    tags: ["street-food", "authentic", "budget", "local"]
  }
];

// Header Component with enhanced navigation
interface HeaderProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, onViewChange }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-2 rounded-lg">
              <MapPin className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                WanderWise
              </h1>
              <p className="text-xs text-gray-500">Crowdsourced Travel Guide</p>
            </div>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-1">
            <button
              onClick={() => onViewChange('explore')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                currentView === 'explore' 
                  ? 'bg-blue-100 text-blue-700 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4" />
                <span>Explore</span>
              </div>
            </button>
            <button
              onClick={() => onViewChange('map')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                currentView === 'map' 
                  ? 'bg-blue-100 text-blue-700 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4" />
                <span>Map View</span>
              </div>
            </button>
            <button
              onClick={() => onViewChange('add')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                currentView === 'add' 
                  ? 'bg-blue-100 text-blue-700 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Plus className="h-4 w-4" />
                <span>Add Place</span>
              </div>
            </button>
          </nav>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t shadow-lg">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {[
              { key: 'explore', label: 'Explore', icon: TrendingUp },
              { key: 'map', label: 'Map View', icon: MapPin },
              { key: 'add', label: 'Add Place', icon: Plus }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => {
                  onViewChange(key);
                  setIsMenuOpen(false);
                }}
                className={`flex items-center space-x-3 w-full px-3 py-2 rounded-md text-base font-medium transition-all ${
                  currentView === key 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

// Enhanced Location Card Component with voting and social features
interface LocationCardProps {
  location: Location;
  onUpvote: (locationId: string) => void;
  onDownvote?: (locationId: string) => void;
  onOpenDetails?: (location: Location) => void;
  currentUser?: string;
}

const LocationCard: React.FC<LocationCardProps> = ({ 
  location, 
  onUpvote, 
  onDownvote, 
  onOpenDetails, 
  currentUser 
}) => {
  const [isUpvoted, setIsUpvoted] = useState(false);
  const [isDownvoted, setIsDownvoted] = useState(false);
  const [showImageGallery, setShowImageGallery] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const handleUpvote = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      alert('Please sign in to vote');
      return;
    }
    if (isDownvoted) setIsDownvoted(false);
    setIsUpvoted(!isUpvoted);
    onUpvote(location._id || location.id?.toString() || '');
  };

  const handleDownvote = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      alert('Please sign in to vote');
      return;
    }
    if (isUpvoted) setIsUpvoted(false);
    setIsDownvoted(!isDownvoted);
    onDownvote?.(location._id || location.id?.toString() || '');
  };

  const netVotes = location.upvotes - (location.downvotes || 0) + (isUpvoted ? 1 : 0) - (isDownvoted ? 1 : 0);

  return (
    <>
      <div 
        className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100 cursor-pointer"
        onClick={() => onOpenDetails(location)}
      >
        <div className="relative">
          <img 
            src={location.image} 
            alt={location.name}
            className="w-full h-48 object-cover"
          />
          <div className="absolute top-3 right-3">
            <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-gray-800 text-xs font-medium rounded-full shadow-sm">
              {location.category}
            </span>
          </div>
          <div className="absolute bottom-3 left-3">
            <div className="flex items-center space-x-1 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full">
              <Star className="h-3 w-3 text-yellow-400 fill-current" />
              <span className="text-white text-xs font-medium">{location.rating}</span>
            </div>
          </div>
          {location.images && location.images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowImageGallery(true);
              }}
              className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs"
            >
              +{location.images.length - 1} photos
            </button>
          )}
          {location.isVerified && (
            <div className="absolute top-3 left-3">
              <div className="bg-green-500 text-white p-1 rounded-full">
                <Star className="h-3 w-3 fill-current" />
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-semibold text-gray-900 leading-tight">{location.name}</h3>
          </div>
          
          <p className="text-sm text-gray-600 mb-2 flex items-center">
            <MapPin className="h-3 w-3 mr-1" />
            {location.location}
          </p>
          
          <p className="text-gray-700 text-sm mb-3 line-clamp-2">{location.description}</p>
          
          {/* Tags */}
          <div className="flex flex-wrap gap-1 mb-3">
            {location.tags?.slice(0, 3).map(tag => (
              <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                #{tag}
              </span>
            ))}
          </div>

          {/* Social Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleUpvote}
                  className={`flex items-center space-x-1 px-2 py-1 rounded-lg transition-colors ${
                    isUpvoted ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <ThumbsUp className="h-4 w-4" />
                  <span className="text-sm font-medium">{netVotes}</span>
                </button>
                <button
                  onClick={handleDownvote}
                  className={`p-1 rounded-lg transition-colors ${
                    isDownvoted ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <ThumbsDown className="h-4 w-4" />
                </button>
              </div>
              <div className="flex items-center space-x-1 text-gray-500">
                <MessageCircle className="h-4 w-4" />
                <span className="text-sm">{location.reviews}</span>
              </div>
            </div>
            <div className="text-xs text-gray-500">
              by {location.author}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// Enhanced Search Component
const SearchBar = ({ searchTerm, onSearchChange, onFilterToggle }) => {
  return (
    <div className="relative flex space-x-2">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search places, food, adventures..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm"
        />
      </div>
      <button
        onClick={onFilterToggle}
        className="px-4 py-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
      >
        <Filter className="h-5 w-5 text-gray-600" />
      </button>
    </div>
  );
};

// Enhanced Explore View Component
const ExploreView = () => {
  const { locations, updateLocationUpvotes } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('popular'); // popular, recent, rating
  const [showFilters, setShowFilters] = useState(false);

  const categories = ['All', 'Restaurant', 'Adventure', 'Accommodation', 'Attraction'];

  const filteredAndSortedLocations = locations
    .filter(location => {
      const matchesSearch = location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           location.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           location.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = selectedCategory === 'All' || location.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.upvotes - a.upvotes;
        case 'recent':
          return new Date(b.dateAdded) - new Date(a.dateAdded);
        case 'rating':
          return b.rating - a.rating;
        default:
          return 0;
      }
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          Discover Amazing Places
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Explore hidden gems and popular destinations shared by fellow travelers
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-8">
        <SearchBar 
          searchTerm={searchTerm} 
          onSearchChange={setSearchTerm}
          onFilterToggle={() => setShowFilters(!showFilters)}
        />
        
        {/* Filter Panel */}
        {showFilters && (
          <div className="mt-4 p-4 bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Categories */}
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <div className="flex gap-2 flex-wrap">
                  {categories.map(category => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        selectedCategory === category
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sort by</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="popular">Most Popular</option>
                  <option value="recent">Most Recent</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <div className="text-2xl font-bold">{locations.length}</div>
          <div className="text-blue-100">Places Discovered</div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <div className="text-2xl font-bold">{locations.reduce((sum, loc) => sum + loc.upvotes, 0)}</div>
          <div className="text-purple-100">Total Upvotes</div>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 text-white">
          <div className="text-2xl font-bold">{locations.reduce((sum, loc) => sum + loc.reviews, 0)}</div>
          <div className="text-green-100">Reviews & Comments</div>
        </div>
      </div>

      {/* Location Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAndSortedLocations.map(location => (
          <LocationCard 
            key={location._id || location.id} 
            location={location} 
            onUpvote={(id) => voteLocation(id, 'upvote')}
            onDownvote={(id) => voteLocation(id, 'downvote')}
            onOpenDetails={(loc) => {
              // Handle opening details - for now just log it
              console.log('Open details for:', loc.name);
            }}
            currentUser={currentUser?.username}
          />
        ))}
      </div>

      {/* Empty State */}
      {filteredAndSortedLocations.length === 0 && (
        <div className="text-center py-12">
          <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <MapPin className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No places found</h3>
          <p className="text-gray-500 mb-4">Try adjusting your search or filters.</p>
          <button 
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('All');
            }}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
};

// Map View Component (Simplified for now)
const MapView = () => {
  const { locations } = useApp();
  
  return (
    <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
          <MapPin className="h-8 w-8 text-blue-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Interactive Map Coming Soon!</h3>
        <p className="text-gray-600 mb-4">
          We're working on an amazing interactive map to visualize all {locations.length} locations.
        </p>
        <div className="text-sm text-gray-500">
          Features will include: Click to add locations, Cluster markers, Location details popup
        </div>
      </div>
    </div>
  );
};

// Enhanced Add Location Form Component
const AddLocationForm = () => {
  const { addLocation } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    category: 'Restaurant',
    location: '',
    description: '',
    tips: '',
    tags: '',
    coordinates: [28.6139, 77.2090] // Default to Delhi
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!formData.name || !formData.location || !formData.description) {
      alert('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    
    const newLocation = {
      ...formData,
      id: Date.now(),
      rating: 0,
      reviews: 0,
      upvotes: 0,
      author: "Anonymous User", // In real app, get from auth
      dateAdded: new Date().toISOString().split('T')[0],
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop"
    };
    
    // Simulate API call
    setTimeout(() => {
      addLocation(newLocation);
      alert('Location added successfully! 🎉');
      setFormData({ 
        name: '', 
        category: 'Restaurant', 
        location: '', 
        description: '',
        tips: '',
        tags: '',
        coordinates: [28.6139, 77.2090]
      });
      setIsSubmitting(false);
    }, 1000);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="text-center mb-6">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
            <Plus className="h-6 w-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Share a Great Place</h2>
          <p className="text-gray-600">
            Help fellow travelers discover amazing places by sharing your experiences
          </p>
        </div>
        
        <div className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Place Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., Sunset Point Cafe"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Restaurant">🍽️ Restaurant</option>
                <option value="Adventure">🏔️ Adventure</option>
                <option value="Accommodation">🏨 Accommodation</option>
                <option value="Attraction">🎯 Attraction</option>
              </select>
            </div>

            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                Location *
              </label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="City, State/Country"
              />
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="What makes this place special? Share your experience..."
            />
          </div>

          <div>
            <label htmlFor="tips" className="block text-sm font-medium text-gray-700 mb-2">
              Travel Tips
            </label>
            <textarea
              id="tips"
              name="tips"
              value={formData.tips}
              onChange={handleChange}
              rows={2}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Any tips for other travelers? Best time to visit, what to bring, etc."
            />
          </div>

          <div>
            <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
              Tags
            </label>
            <input
              type="text"
              id="tags"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., budget, family-friendly, romantic (comma separated)"
            />
            <p className="text-xs text-gray-500 mt-1">Separate tags with commas</p>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <Navigation className="h-5 w-5 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-900">Coming Soon!</span>
            </div>
            <p className="text-sm text-blue-700">
              Interactive map integration for precise location selection and photo uploads are coming in the next update!
            </p>
          </div>

          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg hover:from-blue-700 hover:to-purple-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {isSubmitting ? 'Adding Place...' : 'Share This Place'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Main App Component
const App = () => {
  const [currentView, setCurrentView] = useState('explore');
  const [locations, setLocations] = useState<Location[]>([]);
  const [currentUser, setCurrentUser] = useState<ApiUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize app - check if user is logged in and fetch locations
  useEffect(() => {
    const initApp = async () => {
      setIsLoading(true);
      try {
        // Check if user is authenticated
        if (apiService.isAuthenticated()) {
          try {
            const response = await apiService.getProfile();
            if (response.success && response.data) {
              setCurrentUser(response.data.user);
            }
          } catch (error) {
            // Token might be invalid, logout
            apiService.logout();
          }
        }
        
        // Fetch initial locations
        await fetchLocations();
      } catch (error) {
        console.error('App initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initApp();
  }, []);

  const fetchLocations = async (params?: any) => {
    try {
      setIsLoading(true);
      const response = await apiService.getLocations(params);
      if (response.success && response.data) {
        setLocations(response.data.locations.map(convertApiLocation));
      }
    } catch (error) {
      console.error('Failed to fetch locations:', error);
      // Fallback to sample data if API fails
      setLocations(sampleLocations);
    } finally {
      setIsLoading(false);
    }
  };

  // Convert API location format to component format
  const convertApiLocation = (apiLocation: ApiLocation): Location => {
    return {
      ...apiLocation,
      id: apiLocation._id,
      image: apiLocation.primaryImage || (apiLocation.images?.[0]?.url) || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
      location: typeof apiLocation.location === 'string' ? apiLocation.location : 
        `${apiLocation.location.city}, ${apiLocation.location.state}, ${apiLocation.location.country}`,
      rating: typeof apiLocation.rating === 'number' ? apiLocation.rating : apiLocation.rating.average,
      reviews: Array.isArray(apiLocation.reviews) ? apiLocation.reviews.length : apiLocation.reviews || 0,
      upvotes: apiLocation.upvoteCount || 0,
      downvotes: apiLocation.downvoteCount || 0,
      author: typeof apiLocation.author === 'string' ? apiLocation.author : apiLocation.author.username,
      dateAdded: apiLocation.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0]
    };
  };

  const addLocation = (newLocation: Location) => {
    setLocations(prev => [...prev, newLocation]);
  };

  const updateLocationUpvotes = (locationId: string, increment: boolean) => {
    setLocations(prev => prev.map(location => 
      location._id === locationId || location.id === parseInt(locationId)
        ? { ...location, upvotes: (location.upvotes || 0) + (increment ? 1 : -1) }
        : location
    ));
  };

  const voteLocation = async (locationId: string, type: 'upvote' | 'downvote') => {
    if (!currentUser) {
      alert('Please sign in to vote');
      return;
    }

    try {
      const response = await apiService.voteLocation(locationId, type);
      if (response.success && response.data) {
        // Update local state with new vote counts
        setLocations(prev => prev.map(location => {
          if (location._id === locationId) {
            return {
              ...location,
              upvotes: response.data!.upvoteCount,
              downvotes: response.data!.downvoteCount,
              netVotes: response.data!.netVotes
            };
          }
          return location;
        }));
      }
    } catch (error) {
      console.error('Failed to vote:', error);
      alert('Failed to submit vote. Please try again.');
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await apiService.login({ email, password });
      if (response.success && response.data) {
        setCurrentUser(response.data.user);
        alert('Login successful!');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      alert(error.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (username: string, email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await apiService.register({ username, email, password });
      if (response.success && response.data) {
        setCurrentUser(response.data.user);
        alert('Registration successful! Welcome to WanderWise!');
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      alert(error.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    apiService.logout();
    setCurrentUser(null);
    alert('Logged out successfully!');
  };

  const appContextValue: AppContextType = {
    locations,
    setLocations,
    addLocation,
    updateLocationUpvotes,
    currentView,
    setCurrentView,
    currentUser,
    setCurrentUser,
    isLoading,
    setIsLoading,
    login,
    register,
    logout,
    fetchLocations,
    voteLocation
  };

  const renderView = () => {
    switch (currentView) {
      case 'explore':
        return <ExploreView />;
      case 'map':
        return <MapView />;
      case 'add':
        return <AddLocationForm />;
      default:
        return <ExploreView />;
    }
  };

  return (
    <AppContext.Provider value={appContextValue}>
      <div className="min-h-screen bg-gray-50">
        <Header currentView={currentView} onViewChange={setCurrentView} />
        <main>
          {renderView()}
        </main>
      </div>
    </AppContext.Provider>
  );
};

export default App;