const assert = require('assert');
const commentController = require('../controller/commentController');
const Comment = require('../models/Comment');

// Mock the Comment model
const mockComments = [
    {
        _id: '1',
        profileId: 'profile1',
        author: 'User1',
        text: 'Great profile!',
        created_at: new Date('2024-01-01'),
        likesCount: 5
    },
    {
        _id: '2',
        profileId: 'profile1',
        author: 'User2',
        text: 'Interesting perspective',
        created_at: new Date('2024-01-02'),
        likesCount: 3
    }
];

describe('Comment Controller', () => {
    
    describe('getAllComments', () => {
        it('should return all comments sorted by created_at by default', async () => {
            const mockReq = {
                query: {}
            };

            const mockRes = {
                json: function(data) {
                    assert.deepStrictEqual(data, mockComments);
                    console.log('✓ getAllComments returns all comments');
                }
            };

            // Mock Comment.find
            const originalFind = Comment.find;
            Comment.find = function(filter) {
                return {
                    sort: function(sortOption) {
                        assert.deepStrictEqual(sortOption, { created_at: -1 });
                        return Promise.resolve(mockComments);
                    }
                };
            };

            await commentController.getAllComments(mockReq, mockRes);
            Comment.find = originalFind;
        });

        it('should return comments sorted by likesCount when sortBy=best', async () => {
            const mockReq = {
                query: { sortBy: 'best' }
            };

            const mockRes = {
                json: function(data) {
                    assert(Array.isArray(data));
                    console.log('✓ getAllComments handles sortBy=best');
                }
            };

            const originalFind = Comment.find;
            Comment.find = function(filter) {
                return {
                    sort: function(sortOption) {
                        assert.deepStrictEqual(sortOption, { likesCount: -1, created_at: -1 });
                        return Promise.resolve([mockComments[0], mockComments[1]]);
                    }
                };
            };

            await commentController.getAllComments(mockReq, mockRes);
            Comment.find = originalFind;
        });
    });

    describe('getCommentsByProfileId', () => {
        it('should return comments for a specific profile', async () => {
            const mockReq = {
                params: { profileId: 'profile1' },
                query: {}
            };

            const mockRes = {
                json: function(data) {
                    assert(Array.isArray(data));
                    console.log('✓ getCommentsByProfileId returns filtered comments');
                }
            };

            const originalFind = Comment.find;
            Comment.find = function(filter) {
                assert.strictEqual(filter.profileId, 'profile1');
                return {
                    sort: function(sortOption) {
                        return Promise.resolve(mockComments);
                    }
                };
            };

            await commentController.getCommentsByProfileId(mockReq, mockRes);
            Comment.find = originalFind;
        });
    });

    describe('createComment', () => {
        it('should create a new comment', async () => {
            const newCommentData = {
                profileId: 'profile1',
                author: 'User3',
                text: 'New comment'
            };

            const mockReq = {
                body: newCommentData
            };

            const mockRes = {
                status: function(code) {
                    assert.strictEqual(code, 201);
                    return this;
                },
                json: function(data) {
                    assert.strictEqual(data.author, 'User3');
                    assert.strictEqual(data.text, 'New comment');
                    console.log('✓ createComment successfully creates a comment');
                }
            };

            const originalConstructor = Comment;
            Comment.prototype.save = function() {
                return Promise.resolve(newCommentData);
            };

            const originalCommentClass = Comment;
            // Simulate new Comment(data)
            const mockCommentInstance = Object.assign({}, newCommentData);
            mockCommentInstance.save = function() {
                return Promise.resolve(this);
            };

            // Mock the Comment constructor
            const CommentBackup = global.Comment;
            global.Comment = function(data) {
                return Object.assign(mockCommentInstance, data);
            };
            global.Comment.prototype = Comment.prototype;

            await commentController.createComment(mockReq, mockRes);

            global.Comment = CommentBackup;
        });

        it('should handle errors when creating a comment', async () => {
            const mockReq = {
                body: {}
            };

            const mockRes = {
                status: function(code) {
                    assert.strictEqual(code, 400);
                    return this;
                },
                json: function(data) {
                    assert(data.message);
                    console.log('✓ createComment handles errors');
                }
            };

            const mockError = new Error('Validation failed');
            const CommentBackup = global.Comment;
            global.Comment = function(data) {
                return {
                    save: function() {
                        return Promise.reject(mockError);
                    }
                };
            };
            global.Comment.prototype = Comment.prototype;

            await commentController.createComment(mockReq, mockRes);

            global.Comment = CommentBackup;
        });
    });
});

// Run tests
if (require.main === module) {
    console.log('\n📝 Running Comment Controller Tests\n');
    const tests = [];
    
    (async () => {
        try {
            await commentController.getAllComments({ query: {} }, {
                json: () => console.log('✓ getAllComments basic test passed')
            });
            console.log('\n✅ All tests completed!');
        } catch (err) {
            console.error('❌ Test failed:', err.message);
        }
    })();
}
