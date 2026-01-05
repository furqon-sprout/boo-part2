# BooComment

Express.js API for profiles, comments, and voting.

## Features

- **Profiles**: Create and retrieve user profiles
- **Comments**: Comment on profiles
- **Like**: Likes comment

## Installation

```bash
npm install
```

## Setup

Create `.env` file:
```
MONGODB_URI=mongodb://localhost:27017/boocomment
PORT=3000
```

## Running

```bash
npm run dev
```

## Testing

```bash
npm test
```

## API Routes

**Profiles**
- `GET /api/profiles` - Get all profiles
- `GET /api/profiles/:id` - Get profile by ID
- `POST /api/profiles` - Create profile

**Comments**
- `GET /api/comments` - Get all comments
- `GET /api/comments/profile/:profileId` - Get comments for profile
- `POST /api/comments` - Create comment

**Votes**
- `GET /api/likes/:commentId` - Get like for Comment
- `POST /api/likes` - Like Comment

