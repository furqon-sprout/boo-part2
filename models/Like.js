const mongoose = require('mongoose');

const LikeSchema = new mongoose.Schema({
    commentId: { type: mongoose.Schema.Types.ObjectId, ref: 'comments', required: true },
    profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'profiles', required: true },
    created_at: { type: Date, default: Date.now }
});

// Ensure a user can only like a comment once
LikeSchema.index({ commentId: 1, profileId: 1 }, { unique: true });

const Like = mongoose.model("likes", LikeSchema);
module.exports = Like;