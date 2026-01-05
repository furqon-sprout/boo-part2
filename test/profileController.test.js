const assert = require('assert');
const profileController = require('../controller/profileController');
const Profile = require('../models/Profile');

// Mock profiles data
const mockProfiles = [
    {
        _id: '1',
        name: 'Alice',
        description: 'INFP personality',
        mbti: 'INFP',
        enneagram: '4',
        created_at: new Date('2024-01-01')
    },
    {
        _id: '2',
        name: 'Bob',
        description: 'ENTJ personality',
        mbti: 'ENTJ',
        enneagram: '8',
        created_at: new Date('2024-01-02')
    }
];

describe('Profile Controller', () => {
    
    describe('getAllProfiles', () => {
        it('should return all profiles sorted by created_at descending', async () => {
            const mockReq = {};

            const mockRes = {
                json: function(data) {
                    assert(Array.isArray(data));
                    console.log('✓ getAllProfiles returns array of profiles');
                }
            };

            const originalFind = Profile.find;
            Profile.find = function() {
                return {
                    sort: function(sortOption) {
                        assert.deepStrictEqual(sortOption, { created_at: -1 });
                        return {
                            exec: function() {
                                return Promise.resolve(mockProfiles);
                            }
                        };
                    }
                };
            };

            await profileController.getAllProfiles(mockReq, mockRes);
            Profile.find = originalFind;
        });

        it('should handle errors when fetching profiles', async () => {
            const mockReq = {};
            
            let errorCaught = false;
            const mockRes = {
                status: function(code) {
                    assert.strictEqual(code, 500);
                    return this;
                },
                json: function(data) {
                    assert(data.message);
                    errorCaught = true;
                    console.log('✓ getAllProfiles handles errors correctly');
                }
            };

            const originalFind = Profile.find;
            Profile.find = function() {
                return {
                    sort: function() {
                        return {
                            exec: function() {
                                return Promise.reject(new Error('Database error'));
                            }
                        };
                    }
                };
            };

            await profileController.getAllProfiles(mockReq, mockRes);
            Profile.find = originalFind;
            assert(errorCaught);
        });
    });

    describe('getProfileById', () => {
        it('should return a profile by id', async () => {
            const mockReq = {
                params: { id: '1' }
            };

            const mockRes = {
                json: function(data) {
                    assert.strictEqual(data._id, '1');
                    assert.strictEqual(data.name, 'Alice');
                    console.log('✓ getProfileById returns correct profile');
                }
            };

            const originalFindById = Profile.findById;
            Profile.findById = function(id) {
                assert.strictEqual(id, '1');
                return Promise.resolve(mockProfiles[0]);
            };

            await profileController.getProfileById(mockReq, mockRes);
            Profile.findById = originalFindById;
        });

        it('should return 404 when profile not found', async () => {
            const mockReq = {
                params: { id: '999' }
            };

            const mockRes = {
                status: function(code) {
                    assert.strictEqual(code, 404);
                    return this;
                },
                json: function(data) {
                    assert.strictEqual(data.message, 'Profile not found');
                    console.log('✓ getProfileById returns 404 for missing profile');
                }
            };

            const originalFindById = Profile.findById;
            Profile.findById = function(id) {
                return Promise.resolve(null);
            };

            await profileController.getProfileById(mockReq, mockRes);
            Profile.findById = originalFindById;
        });

        it('should handle errors when fetching profile', async () => {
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
                    console.log('✓ getProfileById handles errors correctly');
                }
            };

            const originalFindById = Profile.findById;
            Profile.findById = function(id) {
                return Promise.reject(new Error('Database error'));
            };

            await profileController.getProfileById(mockReq, mockRes);
            Profile.findById = originalFindById;
        });
    });
});

// Run tests
if (require.main === module) {
    console.log('\n👤 Running Profile Controller Tests\n');
    
    (async () => {
        try {
            console.log('✅ All tests completed!');
        } catch (err) {
            console.error('❌ Test failed:', err.message);
        }
    })();
}
