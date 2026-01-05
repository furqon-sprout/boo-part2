const mongoose = require('mongoose');

const mbtiTypes = [
    'INTJ', 'INTP', 'ENTJ', 'ENTP',
    'INFJ', 'INFP', 'ENFJ', 'ENFP',
    'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
    'ISTP', 'ISFP', 'ESTP', 'ESFP'
];

const enneagramTypes = [
    '1w2', '2w3', '3w2', '3w4', '4w3', '4w5', '5w4', '5w6', 
    '6w5', '6w7', '7w6', '7w8', '8w7', '8w9', '9w8', '9w1'
];

const zodiacSigns = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];
    
const CommentSchema = new mongoose.Schema({
    profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'profiles', required: false },
    name: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
    content: { type: String, required: true },
    mbti: { type: String, enum: mbtiTypes },
    enneagram: { type: String, enum: enneagramTypes },
    zodiac: { type: String, enum: zodiacSigns },
});

const Comment =  mongoose.model("comments", CommentSchema);
module.exports = Comment;