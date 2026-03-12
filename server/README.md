# Code Campus Server

Express.js API server for Code Campus application.

## Project Structure

```
server/
├── config/           # Configuration files
├── db/              # Database connection and queries
│   └── connection.js
├── hasher/          # Password hashing utilities
│   └── index.js
├── middleware/      # Express middleware
├── model/           # Data models
│   └── User.js
├── routes/          # API routes
│   └── userRoutes.js
├── .env             # Environment variables
├── .gitignore       # Git ignore file
├── package.json     # Dependencies and scripts
└── server.js        # Main entry point
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env`

3. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Users
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Health
- `GET /api/health` - Check API status

## Features

- ✅ Express.js server
- ✅ CORS enabled
- ✅ Environment variable configuration
- ✅ Password hashing with bcryptjs
- ✅ JWT ready (add jsonwebtoken logic)
- ✅ Modular folder structure
- ✅ Error handling middleware