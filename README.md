# Mini Social App

A full-stack social feed app built with React, Express, MongoDB, and JWT auth.

## What It Does

- Users can sign up and log in with email and password.
- Users can create posts with text, image, or both.
- All posts appear in a public feed.
- Users can like or dislike a post only once.
- Users can comment on posts.
- Comment and reaction counts are stored in MongoDB.
- The UI is responsive for mobile, tablet, laptop, and large screens.

## Tech Stack

- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express, Mongoose, JWT, bcrypt
- Database: MongoDB Atlas
- Deployment targets: Vercel or Netlify for frontend, Render for backend

## Project Structure

### Backend

- `backend/server.js` starts the server and connects to MongoDB.
- `backend/app.js` configures Express, middleware, routes, and error handling.
- `backend/config/db.js` connects to MongoDB Atlas through `MONGO_URI`.
- `backend/models/user.js` stores signup/login users.
- `backend/models/post.js` stores feed posts, reactions, and comments.
- `backend/controllers/authcontroller.js` handles signup and login.
- `backend/controllers/postcontroller.js` handles feed loading, posting, likes, dislikes, and comments.
- `backend/routes/` defines the API endpoints.
- `backend/seed.js` inserts demo users and demo posts into MongoDB.

### Frontend

- `frontend/src/App.jsx` defines the routes.
- `frontend/src/context/AuthContext.jsx` stores login state in localStorage.
- `frontend/src/services/api.js` talks to the backend API.
- `frontend/src/pages/` contains login, signup, and feed pages.
- `frontend/src/components/` contains the reusable UI pieces.
- `frontend/src/styles/` contains the responsive styling.

## Where Data Loads From

- The feed is loaded from `GET /api/posts` in `frontend/src/services/api.js`.
- That endpoint is handled by `backend/controllers/postcontroller.js`.
- MongoDB data is read by Mongoose models in `backend/models/`.
- In development only, the frontend can fall back to local mock posts if the backend is unavailable.
- In production, the app should rely on the backend and MongoDB Atlas.

## Database Schema

You do not need to create collections manually in Atlas.

- Mongoose defines the schema in code.
- When the app writes the first user or post, MongoDB creates the collection automatically.
- The important schema files are `backend/models/user.js` and `backend/models/post.js`.

## Sample Data / Dummy Profiles

To show multiple profiles in the feed, use the seed script.

From the `backend` folder:

```bash
npm install
npm run seed
```

This will:

- clear existing users and posts
- create demo users in MongoDB
- create demo posts from different profiles
- add likes, dislikes, and comments so the feed looks populated

Demo login password for all seeded users:

```text
Password123!
```

## Project Files to Review

If someone is reading the codebase, these are the most important files and folders:

- `README.md` — overall app purpose, setup, and seed instructions
- `backend/.env.example` — required backend environment variables
- `backend/package.json` — backend scripts and dependencies
- `backend/seed.js` — demo data population for users and posts
- `backend/models/post.js` — post schema and reaction storage
- `backend/controllers/postcontroller.js` — feed actions, like/dislike rules, comments
- `frontend/src/services/api.js` — backend API integration and mock fallback behavior
- `frontend/src/pages/FeedPage.jsx` — feed loading and state updates
- `frontend/src/components/PostCard.jsx` — post display and reaction buttons
- `frontend/src/context/AuthContext.jsx` — auth state and storage
- `frontend/src/styles/` — UI styling and responsive layout

This codebase avoids duplicate reaction data by storing only `likedBy` and `dislikedBy` arrays on posts.

## Environment Files

The code does not read `.env.example` directly.

Use a real `.env` file for local development and deployment.

### Backend env vars

```env
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=https://your-frontend-url
PORT=5000
```

### Frontend env vars

```env
VITE_API_URL=https://your-backend-url/api
```

`.env.example` files are only templates so someone opening the repo knows what to create locally.

## Local Development

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Deployment

### Frontend

- Deploy to Vercel or Netlify
- Build command: `npm run build`
- Publish directory: `dist`

### Backend

- Deploy to Render
- Start command: `npm start`
- Set `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`

### Database

- Use MongoDB Atlas
- Allow the backend IP or use Atlas network access suitable for Render

## What A Reviewer Should Look At First

If someone is reading the codebase, start here:

1. `backend/models/post.js`
2. `backend/controllers/postcontroller.js`
3. `frontend/src/services/api.js`
4. `frontend/src/pages/FeedPage.jsx`
5. `frontend/src/components/PostCard.jsx`
6. `frontend/src/styles/`

That path shows the data model, the API behavior, the feed flow, and the responsive UI.

## Notes

- `node_modules`, build outputs, and other generated files should stay out of version control.
- The project is ready for the assignment deployment flow.
