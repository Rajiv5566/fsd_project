const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Types for API responses
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: any[];
}

interface LocationResponse {
  locations: Location[];
}

interface AuthResponse {
  user: User;
  token: string;
}

interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  joinedDate: string;
  stats: {
    locationsAdded: number;
    totalUpvotes: number;
    totalDownvotes: number;
  };
}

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
  };
  description: string;
  tips?: string;
  tags: string[];
  images: Array<{
    url: string;
    caption?: string;
    isPrimary: boolean;
  }>;
  author: {
    _id: string;
    username: string;
    avatar?: string;
  };
  upvoteCount: number;
  downvoteCount: number;
  netVotes: number;
  rating: {
    average: number;
    count: number;
  };
  reviews: Array<{
    user: {
      username: string;
      avatar?: string;
    };
    rating: number;
    comment?: string;
    createdAt: string;
  }>;
  primaryImage?: string;
  visitCount: number;
  createdAt: string;
  updatedAt: string;
}

class ApiService {
  private token: string | null = null;

  constructor() {
    // Get token from localStorage on initialization
    this.token = localStorage.getItem('wanderwise_token');
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    return headers;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...this.getHeaders(),
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  // Auth methods
  async register(userData: {
    username: string;
    email: string;
    password: string;
  }): Promise<ApiResponse<AuthResponse>> {
    const response = await this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (response.data?.token) {
      this.setToken(response.data.token);
    }

    return response;
  }

  async login(credentials: {
    email: string;
    password: string;
  }): Promise<ApiResponse<AuthResponse>> {
    const response = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    if (response.data?.token) {
      this.setToken(response.data.token);
    }

    return response;
  }

  async getProfile(): Promise<ApiResponse<{ user: User }>> {
    return this.request<{ user: User }>('/auth/profile');
  }

  logout(): void {
    this.token = null;
    localStorage.removeItem('wanderwise_token');
  }

  private setToken(token: string): void {
    this.token = token;
    localStorage.setItem('wanderwise_token', token);
  }

  // Location methods
  async getLocations(params?: {
    category?: string;
    search?: string;
    sort?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<LocationResponse>> {
    const searchParams = new URLSearchParams();
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, value.toString());
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = `/locations${queryString ? `?${queryString}` : ''}`;
    
    return this.request<LocationResponse>(endpoint);
  }

  async getLocation(id: string): Promise<ApiResponse<{ location: Location }>> {
    return this.request<{ location: Location }>(`/locations/${id}`);
  }

  async createLocation(locationData: {
    name: string;
    category: string;
    location: {
      address: string;
      city: string;
      state: string;
      country: string;
      coordinates: [number, number];
    };
    description: string;
    tips?: string;
    tags: string[];
    images?: Array<{
      url: string;
      caption?: string;
      isPrimary: boolean;
    }>;
  }): Promise<ApiResponse<{ location: Location }>> {
    return this.request<{ location: Location }>('/locations', {
      method: 'POST',
      body: JSON.stringify(locationData),
    });
  }

  async voteLocation(id: string, type: 'upvote' | 'downvote'): Promise<ApiResponse<{
    upvoteCount: number;
    downvoteCount: number;
    netVotes: number;
  }>> {
    return this.request<{
      upvoteCount: number;
      downvoteCount: number;
      netVotes: number;
    }>(`/locations/${id}/vote`, {
      method: 'POST',
      body: JSON.stringify({ type }),
    });
  }

  async addReview(
    locationId: string,
    reviewData: { rating: number; comment?: string }
  ): Promise<ApiResponse<{ location: Location }>> {
    return this.request<{ location: Location }>(`/locations/${locationId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  }

  // Utility methods
  isAuthenticated(): boolean {
    return this.token !== null;
  }

  getToken(): string | null {
    return this.token;
  }
}

export const apiService = new ApiService();
export type { Location, User, ApiResponse };
