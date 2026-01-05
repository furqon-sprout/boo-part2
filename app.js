const express = require('express');
const dotenv = require('dotenv');
const { default: mongoose } = require('mongoose');

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('MongoDB connected'))
.catch(err => console.log('MongoDB connection error:', err));

// Controllers
const profileController = require('./controller/profileController');
const commentController = require('./controller/commentController');
const likeController = require('./controller/likeController');

// Routes
app.get('/api/profiles', profileController.getAllProfiles);
app.get('/api/profiles/:id', profileController.getProfileById);

app.get('/api/comments', commentController.getAllComments);
app.get('/api/comments/profile/:profileId', commentController.getCommentsByProfileId);
app.post('/api/comments', commentController.createComment);

app.get('/api/likes/comment/:commentId', likeController.getLikesByCommentId);
app.post('/api/likes', likeController.createLike);
app.delete('/api/likes/:id', likeController.deleteLike);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));