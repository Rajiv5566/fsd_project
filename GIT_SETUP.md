# Git Setup and GitHub Deployment Guide

## Prerequisites

1. **Install Git**: Download and install Git from [https://git-scm.com/downloads](https://git-scm.com/downloads)
2. **GitHub Account**: Ensure you have access to the repository `https://github.com/Rajiv5566/fsd_project.git`

## Step 1: Initialize Git Repository

Open Command Prompt or PowerShell in the project directory and run:

```bash
git init
```

## Step 2: Configure Git (if not done already)

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

## Step 3: Add Remote Repository

```bash
git remote add origin https://github.com/Rajiv5566/fsd_project.git
```

## Step 4: Add All Files

```bash
git add .
```

## Step 5: Create Initial Commit

```bash
git commit -m "Initial commit: WanderWise travel guide with React frontend and Node.js backend

Features:
- React 19 + TypeScript frontend with Tailwind CSS
- Node.js + Express + MongoDB backend
- JWT authentication system
- Location CRUD operations with voting system
- Responsive design with modern UI
- Full API integration
- Comprehensive documentation

Tech Stack:
- Frontend: React, TypeScript, Tailwind CSS, Vite
- Backend: Node.js, Express, MongoDB, JWT
- Database: MongoDB with Mongoose ODM
- Authentication: JWT with bcrypt password hashing
- Validation: Express-validator
- Security: Helmet, CORS, Rate limiting"
```

## Step 6: Push to GitHub

```bash
git branch -M main
git push -u origin main
```

## Alternative: Using GitHub Desktop

If you prefer a GUI:

1. Download and install [GitHub Desktop](https://desktop.github.com/)
2. Open GitHub Desktop
3. Click "Add an Existing Repository from your Hard Drive"
4. Select the `travel-guide` folder
5. Click "Publish repository"
6. Enter repository name: `fsd_project`
7. Set the repository to public or private as needed
8. Click "Publish Repository"

## Troubleshooting

### If you get permission errors:
1. Make sure you're logged into the correct GitHub account
2. Check if you have write access to the repository
3. Use Personal Access Token if required:
   - Go to GitHub Settings > Developer Settings > Personal Access Tokens
   - Generate a token with repo permissions
   - Use the token as password when prompted

### If the repository already has content:
```bash
git pull origin main --allow-unrelated-histories
```

Then resolve any conflicts and push again.

## Continuous Integration (Optional)

Consider setting up GitHub Actions for automatic testing and deployment:

1. Create `.github/workflows/ci.yml` in your repository
2. Add workflow configuration for testing both frontend and backend
3. Set up automatic deployment to services like Vercel (frontend) and Railway/Heroku (backend)

## Branch Strategy

For collaborative development:

1. **main** - Production ready code
2. **develop** - Development branch
3. **feature/*** - Feature branches
4. **hotfix/*** - Hotfix branches

Example workflow:
```bash
# Create and switch to feature branch
git checkout -b feature/user-authentication

# Make changes, commit, and push
git add .
git commit -m "Add user authentication system"
git push -u origin feature/user-authentication

# Create pull request on GitHub
# After review, merge to develop, then to main
```

## Deployment

### Frontend (Vercel - Recommended)
1. Connect your GitHub repository to Vercel
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add environment variables in Vercel dashboard

### Backend (Railway/Render - Recommended)
1. Connect your GitHub repository
2. Set build command: `cd backend && npm install`
3. Set start command: `cd backend && npm start`
4. Add environment variables in dashboard
5. Connect to MongoDB Atlas for production database

### Environment Variables for Production

**Frontend (Vercel):**
```
VITE_API_URL=https://your-backend-domain.railway.app/api
```

**Backend (Railway/Render):**
```
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/wanderwise
JWT_SECRET=your-super-secure-production-secret
CLIENT_URL=https://your-frontend-domain.vercel.app
```

After setting up, your application will be fully deployed and accessible online!
