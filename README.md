# WanderWise - Crowdsourced Travel Guide

A modern, interactive travel guide application built with React, TypeScript, and Tailwind CSS. Users can discover amazing places, share their travel experiences, and vote on recommendations.

## Features

- 🗺️ **Explore**: Discover amazing places with filtering and search
- 📍 **Interactive Map**: Visualize locations (coming soon)
- ➕ **Add Places**: Share your travel experiences
- 👍 **Voting System**: Upvote and downvote recommendations
- 🔍 **Advanced Search**: Filter by category, rating, and popularity
- 📱 **Responsive Design**: Works on desktop and mobile

## Tech Stack

- **Frontend**: React 19 + TypeScript
- **Styling**: Tailwind CSS 4
- **Icons**: Lucide React
- **Build Tool**: Vite 7
- **Linting**: ESLint 9
- **Maps**: Leaflet (integration planned)

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd travel-guide
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Available Scripts

**Frontend:**
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

**Backend:**
- `cd backend && npm run dev` - Start backend development server
- `cd backend && npm start` - Start backend production server
- `cd backend && npm test` - Run backend tests

## Backend Setup

The application includes a Node.js/Express backend with MongoDB integration.

### Backend Prerequisites

- Node.js 18+ and npm
- MongoDB (local installation or MongoDB Atlas account)

### Backend Installation

1. Navigate to the backend directory
```bash
cd backend
```

2. Install backend dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/wanderwise
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/wanderwise

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# CORS Configuration
CLIENT_URL=http://localhost:5173
```

4. Start the backend server
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### MongoDB Setup

**Option 1: Local MongoDB**
1. Install MongoDB Community Server
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/wanderwise`

**Option 2: MongoDB Atlas (Cloud)**
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in your `.env` file

## API Documentation

The backend provides a RESTful API with the following endpoints:

### Authentication Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (Protected)
- `PUT /api/auth/profile` - Update user profile (Protected)
- `PUT /api/auth/change-password` - Change password (Protected)

### Location Endpoints

- `GET /api/locations` - Get all locations (with filtering, sorting, pagination)
- `GET /api/locations/:id` - Get single location
- `POST /api/locations` - Create new location (Protected)
- `PUT /api/locations/:id` - Update location (Protected - Owner/Admin)
- `DELETE /api/locations/:id` - Delete location (Protected - Owner/Admin)
- `POST /api/locations/:id/vote` - Vote on location (Protected)
- `POST /api/locations/:id/reviews` - Add review (Protected)
- `GET /api/locations/user/:userId` - Get user's locations

### API Response Format

All API responses follow this structure:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data here
  }
}
```

Error responses:
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    // Validation errors if any
  ]
}
```

### Authentication

Protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### API Testing

You can test the API using:

1. **Built-in Documentation**: Visit `http://localhost:5000/api/docs`
2. **Health Check**: Visit `http://localhost:5000/health`
3. **Postman/Insomnia**: Import the API endpoints
4. **curl**: Example commands below

#### Example API Calls

**Register User:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "traveler123",
    "email": "user@example.com",
    "password": "SecurePass123"
  }'
```

**Get Locations:**
```bash
curl -X GET "http://localhost:5000/api/locations?category=Restaurant&limit=10"
```

**Vote on Location (requires authentication):**
```bash
curl -X POST http://localhost:5000/api/locations/LOCATION_ID/vote \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"type": "upvote"}'
```

## Full Stack Development

### Running Both Frontend and Backend

1. **Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

2. **Terminal 2 - Frontend:**
```bash
npm run dev
```

3. **Access the application:**
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
   - API Documentation: `http://localhost:5000/api/docs`

### Environment Variables

**Frontend (.env):**
```env
VITE_API_URL=http://localhost:5000/api
```

**Backend (.env):**
See backend setup section above.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
