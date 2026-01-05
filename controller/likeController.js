const Like = require('../models/Like');

exports.getLikesByCommentId = async (req, res) => {
    try {
        const likes = await Like.find({ commentId: req.params.commentId });
        res.json({ count: likes.length, likes });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.createLike = async (req, res) => {
    const like = new Like(req.body);
    try {
        const newLike = await like.save();
        res.status(201).json(newLike);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ message: 'User has already liked this comment' });
        }
        res.status(400).json({ message: err.message });
    }
};

exports.deleteLike = async (req, res) => {
    try {
        const like = await Like.findByIdAndDelete(req.params.id);
        if (!like) {
            return res.status(404).json({ message: 'Like not found' });
        }
        res.json({ message: 'Like deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
