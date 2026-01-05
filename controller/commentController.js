const Comment = require('../models/Comment');

exports.getAllComments = async (req, res) => {
    try {
        const {sortBy, filter} = req.query;

        let sortOption = { created_at: -1 };
        let filterOption = {};
        
        if (sortBy === 'best') {
            sortOption = { likesCount: -1, created_at: -1 };
        }

        if (filter === 'mbti' ) {
            filterOption = { mbti: { $exists: true, $ne: null } };
        }

        if (filter === 'enneagram' ) {
            filterOption = { enneagram: { $exists: true, $ne: null } };
        }

        if (filter === 'zodiac' ) {
            filterOption = { zodiac: { $exists: true, $ne: null } };
        }
        
        const comments = await Comment.find(filterOption).sort(sortOption);
        res.json(comments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getCommentsByProfileId = async (req, res) => {
    try {
        const {sortBy, filter} = req.query;

        let sortOption = { created_at: -1 };
        let filterOption = {};
        
        if (sortBy === 'best') {
            sortOption = { likesCount: -1, created_at: -1 };
        }

        if (filter === 'mbti' ) {
            filterOption = { mbti: { $exists: true, $ne: null } };
        }

        if (filter === 'enneagram' ) {
            filterOption = { enneagram: { $exists: true, $ne: null } };
        }

        if (filter === 'zodiac' ) {
            filterOption = { zodiac: { $exists: true, $ne: null } };
        }
        
        const comments = await Comment.find({ profileId: req.params.profileId, ...filterOption }).sort(sortOption);
        res.json(comments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.createComment = async (req, res) => {
    const comment = new Comment(req.body);
    try {
        const newComment = await comment.save();
        res.status(201).json(newComment);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};
