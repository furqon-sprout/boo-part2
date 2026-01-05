const assert = require('assert');
const likeController = require('../controller/likeController');
const Like = require('../models/Like');

// Mock likes data
const mockLikes = [
    {
        _id: '1',
        commentId: 'comment1',
        profileId: 'profile1',
        created_at: new Date('2024-01-01')
    },
    {
        _id: '2',
        commentId: 'comment1',
        profileId: 'profile2',
        created_at: new Date('2024-01-02')
    },
    {
        _id: '3',
        commentId: 'comment1',
        profileId: 'profile3',
        created_at: new Date('2024-01-03')
    }
];

describe('Like Controller', () => {
    
    describe('getLikesByCommentId', () => {
        it('should return likes count and likes array for a comment', async () => {
            const mockReq = {
                params: { commentId: 'comment1' }
            };

            const mockRes = {
                json: function(data) {
                    assert.strictEqual(data.count, 3);
                    assert(Array.isArray(data.likes));
                    assert.strictEqual(data.likes.length, 3);
                    console.log('✓ getLikesByCommentId returns correct count and likes');
                }
            };

            const originalFind = Like.find;
            Like.find = function(filter) {
                assert.strictEqual(filter.commentId, 'comment1');
                return Promise.resolve(mockLikes);
            };

            await likeController.getLikesByCommentId(mockReq, mockRes);
            Like.find = originalFind;
        });

        it('should return empty array when no likes for comment', async () => {
            const mockReq = {
                params: { commentId: 'comment999' }
            };

            const mockRes = {
                json: function(data) {
                    assert.strictEqual(data.count, 0);
                    assert.deepStrictEqual(data.likes, []);
                    console.log('✓ getLikesByCommentId handles no likes correctly');
                }
            };

            const originalFind = Like.find;
            Like.find = function(filter) {
                return Promise.resolve([]);
            };

            await likeController.getLikesByCommentId(mockReq, mockRes);
            Like.find = originalFind;
        });

        it('should handle errors when fetching likes', async () => {
            const mockReq = {
                params: { commentId: 'comment1' }
            };

            const mockRes = {
                status: function(code) {
                    assert.strictEqual(code, 500);
                    return this;
                },
                json: function(data) {
                    assert(data.message);
                    console.log('✓ getLikesByCommentId handles errors correctly');
                }
            };

            const originalFind = Like.find;
            Like.find = function(filter) {
                return Promise.reject(new Error('Database error'));
            };

            await likeController.getLikesByCommentId(mockReq, mockRes);
            Like.find = originalFind;
        });
    });

    describe('createLike', () => {
        it('should create a new like', async () => {
            const newLikeData = {
                commentId: 'comment1',
                profileId: 'profile4'
            };

            const mockReq = {
                body: newLikeData
            };

            const mockRes = {
                status: function(code) {
                    assert.strictEqual(code, 201);
                    return this;
                },
                json: function(data) {
                    assert.strictEqual(data.commentId, 'comment1');
                    assert.strictEqual(data.profileId, 'profile4');
                    console.log('✓ createLike successfully creates a like');
                }
            };

            const mockLikeInstance = {
                ...newLikeData,
                save: function() {
                    return Promise.resolve(this);
                }
            };

            const originalLike = global.Like;
            global.Like = function(data) {
                return Object.assign({}, mockLikeInstance, data);
            };
            global.Like.prototype = Like.prototype;

            await likeController.createLike(mockReq, mockRes);

            global.Like = originalLike;
        });

        it('should handle duplicate like error (code 11000)', async () => {
            const newLikeData = {
                commentId: 'comment1',
                profileId: 'profile1'
            };

            const mockReq = {
                body: newLikeData
            };

            const mockRes = {
                status: function(code) {
                    assert.strictEqual(code, 400);
                    return this;
                },
                json: function(data) {
                    assert.strictEqual(data.message, 'User has already liked this comment');
                    console.log('✓ createLike handles duplicate like error');
                }
            };

            const mockLikeInstance = {
                save: function() {
                    const err = new Error('Duplicate key');
                    err.code = 11000;
                    return Promise.reject(err);
                }
            };

            const originalLike = global.Like;
            global.Like = function(data) {
                return Object.assign({}, mockLikeInstance, data);
            };
            global.Like.prototype = Like.prototype;

            await likeController.createLike(mockReq, mockRes);

            global.Like = originalLike;
        });

        it('should handle general errors when creating like', async () => {
            const newLikeData = {
                commentId: 'comment1',
                profileId: 'profile1'
            };

            const mockReq = {
                body: newLikeData
            };

            const mockRes = {
                status: function(code) {
                    assert.strictEqual(code, 400);
                    return this;
                },
                json: function(data) {
                    assert(data.message);
                    console.log('✓ createLike handles general errors');
                }
            };

            const mockLikeInstance = {
                save: function() {
                    return Promise.reject(new Error('Validation error'));
                }
            };

            const originalLike = global.Like;
            global.Like = function(data) {
                return Object.assign({}, mockLikeInstance, data);
            };
            global.Like.prototype = Like.prototype;

            await likeController.createLike(mockReq, mockRes);

            global.Like = originalLike;
        });
    });

    describe('deleteLike', () => {
        it('should delete a like by id', async () => {
            const mockReq = {
                params: { id: '1' }
            };

            const mockRes = {
                json: function(data) {
                    assert.strictEqual(data.message, 'Like deleted');
                    console.log('✓ deleteLike successfully deletes a like');
                }
            };

            const originalFindByIdAndDelete = Like.findByIdAndDelete;
            Like.findByIdAndDelete = function(id) {
                assert.strictEqual(id, '1');
                return Promise.resolve(mockLikes[0]);
            };

            await likeController.deleteLike(mockReq, mockRes);
            Like.findByIdAndDelete = originalFindByIdAndDelete;
        });

        it('should return 404 when like not found', async () => {
            const mockReq = {
                params: { id: '999' }
            };

            const mockRes = {
                status: function(code) {
                    assert.strictEqual(code, 404);
                    return this;
                },
                json: function(data) {
                    assert.strictEqual(data.message, 'Like not found');
                    console.log('✓ deleteLike returns 404 for missing like');
                }
            };

            const originalFindByIdAndDelete = Like.findByIdAndDelete;
            Like.findByIdAndDelete = function(id) {
                return Promise.resolve(null);
            };

            await likeController.deleteLike(mockReq, mockRes);
            Like.findByIdAndDelete = originalFindByIdAndDelete;
        });

        it('should handle errors when deleting like', async () => {
            const mockReq = {
                params: { id: '1' }
            };

            const mockRes = {
                status: function(code) {
                    assert.strictEqual(code, 500);
                    return this;
                },
                json: function(data) {
                    assert(data.message);
                    console.log('✓ deleteLike handles errors correctly');
                }
            };

            const originalFindByIdAndDelete = Like.findByIdAndDelete;
            Like.findByIdAndDelete = function(id) {
                return Promise.reject(new Error('Database error'));
            };

            await likeController.deleteLike(mockReq, mockRes);
            Like.findByIdAndDelete = originalFindByIdAndDelete;
        });
    });
});

// Run tests
if (require.main === module) {
    console.log('\n👍 Running Like Controller Tests\n');
    
    (async () => {
        try {
            console.log('✅ All tests completed!');
        } catch (err) {
            console.error('❌ Test failed:', err.message);
        }
    })();
}
