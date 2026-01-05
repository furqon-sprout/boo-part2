const Profile = require('../models/Profile');

exports.getAllProfiles = async (req, res) => {
    try {
        const profiles = await Profile.find().sort({ created_at: -1 }).exec();
        res.json(profiles);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getProfileById = async (req, res) => {
    try {
        const profile = await Profile.findById(req.params.id);
        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }
        res.json(profile);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
