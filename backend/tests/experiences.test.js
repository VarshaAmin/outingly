const mongoose = require('mongoose');
const request = require('supertest');
const os = require('os');

const app = require('../app');

const Experience = require('../models/Experience');
const Booking = require('../models/Booking');

jest.setTimeout(30000);

const testEmail = `testuser${Date.now()}@example.com`;

let authToken;
let experienceId;

beforeAll(async () => {
    await mongoose.connect(
        'mongodb://127.0.0.1:27017/outingly_test',
        {
            serverSelectionTimeoutMS: 10000,
            runtimeAdapters: {
                os: os
            }
        }
    );

    // Create a test experience
    const experience = await Experience.create({
        name: 'Test London Experience',
        location: 'London',
        price: 50,
        rating: 4.8,
        description: 'Test experience for API testing'
    });

    experienceId = experience._id;
});

afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
});

describe('Experience, Authentication and Booking API Tests', () => {

    // Test 1: Get experiences
    test('GET /api/experiences should return 200', async () => {
        const response = await request(app)
            .get('/api/experiences');

        expect(response.statusCode).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    });

    // Test 2: Register a new user
    test('POST /api/register should register a new user', async () => {
        const response = await request(app)
            .post('/api/register')
            .send({
                name: 'Test User',
                email: testEmail,
                password: 'Test@123'
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.message).toBeDefined();
    });

    // Test 3: Login an existing user
    test('POST /api/login should login an existing user', async () => {
        const response = await request(app)
            .post('/api/login')
            .send({
                email: testEmail,
                password: 'Test@123'
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.token).toBeDefined();
        expect(response.body.user.email).toBe(testEmail);

        authToken = response.body.token;
    });

    // Test 4: Create a booking
    test('POST /api/bookings should create a booking successfully', async () => {
        const response = await request(app)
            .post('/api/bookings')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                name: 'Test User',
                email: testEmail,
                guests: 2,
                date: '2027-01-15',
                experienceId: experienceId
            });

        expect(response.statusCode).toBe(201);

        const savedBooking = await Booking.findOne({
            experienceId: experienceId
        });

        expect(savedBooking).not.toBeNull();
        expect(savedBooking.totalPrice).toBe(100);
        expect(savedBooking.guests).toBe(2);
    });

    // Test 5: Reject booking without authentication
    test('POST /api/bookings should reject unauthenticated users', async () => {
        const response = await request(app)
            .post('/api/bookings')
            .send({
                name: 'Test User',
                email: testEmail,
                guests: 2,
                date: '2027-01-15',
                experienceId: experienceId
            });

        expect(response.statusCode).toBe(401);
    });


    // Test 6: Get bookings for logged-in user
test('GET /api/my-bookings should return the user bookings', async () => {
    const response = await request(app)
        .get('/api/my-bookings')
        .set('Authorization', `Bearer ${authToken}`);

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);

    expect(
        response.body.some(
            booking => booking.experienceId._id === experienceId.toString()
        )
    ).toBe(true);
});


// Test 7: Cancel own booking
test('DELETE /api/my-bookings/:id should cancel own booking', async () => {
    const booking = await Booking.findOne({
        experienceId: experienceId
    });

    const response = await request(app)
        .delete(`/api/my-bookings/${booking._id}`)
        .set('Authorization', `Bearer ${authToken}`);

    expect(response.statusCode).toBe(200);

    const updatedBooking = await Booking.findById(booking._id);

    expect(updatedBooking.status).toBe('Cancelled');
});

// Test 8: Prevent users from cancelling another user's booking
test('DELETE /api/my-bookings/:id should reject another user booking cancellation', async () => {

    // Create a booking using the first user's token
    const bookingResponse = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
            name: 'Test User',
            email: testEmail,
            guests: 2,
            date: '2027-01-20',
            experienceId: experienceId
        });

    expect(bookingResponse.statusCode).toBe(201);

    const booking = await Booking.findOne({
        experienceId: experienceId,
        email: testEmail,
        status: 'Confirmed'
    });

    // Register another user
    const anotherEmail = `another${Date.now()}@example.com`;

    await request(app)
        .post('/api/register')
        .send({
            name: 'Another User',
            email: anotherEmail,
            password: 'Test@123'
        });

    // Login as the second user
    const loginResponse = await request(app)
        .post('/api/login')
        .send({
            email: anotherEmail,
            password: 'Test@123'
        });

    const anotherToken = loginResponse.body.token;

    // Try to cancel the first user's booking
    const response = await request(app)
        .delete(`/api/my-bookings/${booking._id}`)
        .set('Authorization', `Bearer ${anotherToken}`);

    expect(response.statusCode).toBe(404);

    // Verify booking remains confirmed
    const updatedBooking = await Booking.findById(booking._id);

    expect(updatedBooking.status).toBe('Confirmed');
});

// Test 9: Admin should access dashboard statistics
test('GET /api/admin/dashboard should return dashboard statistics', async () => {

    const adminEmail = `admin${Date.now()}@example.com`;

    // Register admin user
    const registerResponse = await request(app)
        .post('/api/register')
        .send({
            name: 'Admin User',
            email: adminEmail,
            password: 'Admin@123'
        });

    expect(registerResponse.statusCode).toBe(201);

    // Promote registered user to admin in test database
    const User = require('../models/User');

    await User.findOneAndUpdate(
        { email: adminEmail },
        { role: 'admin' }
    );

    // Login as admin
    const loginResponse = await request(app)
        .post('/api/login')
        .send({
            email: adminEmail,
            password: 'Admin@123'
        });

    expect(loginResponse.statusCode).toBe(200);

    const adminToken = loginResponse.body.token;

    // Access admin dashboard
    const dashboardResponse = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${adminToken}`);

    expect(dashboardResponse.statusCode).toBe(200);
    expect(dashboardResponse.body).toHaveProperty('totalUsers');
    expect(dashboardResponse.body).toHaveProperty('totalBookings');
    expect(dashboardResponse.body).toHaveProperty('totalRevenue');
});

// Test 10: Admin should view all bookings
test('GET /api/admin/bookings should return all bookings', async () => {

    // Reuse the admin account created in Test 9
    const admin = await require('../models/User').findOne({
        role: 'admin',
        name: 'Admin User'
    });

    const loginResponse = await request(app)
        .post('/api/login')
        .send({
            email: admin.email,
            password: 'Admin@123'
        });

    const adminToken = loginResponse.body.token;

    const response = await request(app)
        .get('/api/admin/bookings')
        .set('Authorization', `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
});
// Test 11: Admin should update booking status
test('PATCH /api/admin/bookings/:id/status should update booking status', async () => {

    const User = require('../models/User');

    const admin = await User.findOne({
        role: 'admin',
        name: 'Admin User'
    });

    const loginResponse = await request(app)
        .post('/api/login')
        .send({
            email: admin.email,
            password: 'Admin@123'
        });

    const adminToken = loginResponse.body.token;

    const booking = await Booking.findOne({
        experienceId: experienceId,
        email: testEmail
    });

    const response = await request(app)
        .patch(`/api/admin/bookings/${booking._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
            status: 'Completed'
        });

    expect(response.statusCode).toBe(200);

    const updatedBooking = await Booking.findById(booking._id);

    expect(updatedBooking.status).toBe('Completed');
});

// Test 12: Admin should view all users
test('GET /api/admin/users should return all users', async () => {
    const User = require('../models/User');

    const admin = await User.findOne({
        role: 'admin',
        name: 'Admin User'
    });

    const login = await request(app)
        .post('/api/login')
        .send({
            email: admin.email,
            password: 'Admin@123'
        });

    const response = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${login.body.token}`);

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);

    response.body.forEach(user => {
        expect(user.password).toBeUndefined();
    });
});


// Test 13: Normal user should not access admin dashboard
test('GET /api/admin/dashboard should reject normal users', async () => {
    const response = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${authToken}`);

    expect(response.statusCode).toBe(403);
});


// Test 14: Admin should add a new experience
test('POST /api/admin/experiences should add an experience', async () => {
    const User = require('../models/User');

    const admin = await User.findOne({
        role: 'admin',
        name: 'Admin User'
    });

    const login = await request(app)
        .post('/api/login')
        .send({
            email: admin.email,
            password: 'Admin@123'
        });

    const response = await request(app)
        .post('/api/admin/experiences')
        .set('Authorization', `Bearer ${login.body.token}`)
        .send({
        name: `Test Oxford Experience ${Date.now()}`,
        location: 'Oxford',
        price: 40,
        rating: 4.8,
        image: 'https://example.com/oxford.jpg',
        description: 'Test experience'
});

    expect(response.statusCode).toBe(201);
});


// Test 15: Admin should not add duplicate experiences
test('POST /api/admin/experiences should reject duplicate experiences', async () => {
    const User = require('../models/User');

    const admin = await User.findOne({
        role: 'admin',
        name: 'Admin User'
    });

    const login = await request(app)
        .post('/api/login')
        .send({
            email: admin.email,
            password: 'Admin@123'
        });

     const experienceData = {
     name: `Duplicate Test Experience ${Date.now()}`,
     location: 'London',
     price: 35,
     rating: 4.7,
     image: 'https://example.com/london.jpg',
     description: 'Duplicate test'
        };

    const firstResponse = await request(app)
        .post('/api/admin/experiences')
        .set('Authorization', `Bearer ${login.body.token}`)
        .send(experienceData);

    const secondResponse = await request(app)
        .post('/api/admin/experiences')
        .set('Authorization', `Bearer ${login.body.token}`)
        .send(experienceData);

    expect(firstResponse.statusCode).toBe(201);
    expect(secondResponse.statusCode).toBe(400);
});


// Test 16: Admin should update an experience
test('PUT /api/admin/experiences/:id should update experience', async () => {
    const User = require('../models/User');

    const admin = await User.findOne({
        role: 'admin',
        name: 'Admin User'
    });

    const login = await request(app)
        .post('/api/login')
        .send({
            email: admin.email,
            password: 'Admin@123'
        });

    const experience = await Experience.create({
        name: `Experience To Update ${Date.now()}`,
        location: 'London',
        price: 30,
        rating: 4.5,
        description: 'Before update'
    });

    const response = await request(app)
        .put(`/api/admin/experiences/${experience._id}`)
        .set('Authorization', `Bearer ${login.body.token}`)
        .send({
        name: `Updated Experience ${Date.now()}`,
        location: 'Manchester',
        price: 50,
        rating: 4.9,
        image: 'https://example.com/manchester.jpg',
        description: 'After update'
});

    expect(response.statusCode).toBe(200);

    const updated = await Experience.findById(experience._id);

    expect(updated.name).toBe(response.body.experience.name);
   expect(updated.price).toBe(50);
});


// Test 17: Admin should delete an experience without bookings
test('DELETE /api/admin/experiences/:id should delete an experience', async () => {
    const User = require('../models/User');

    const admin = await User.findOne({
        role: 'admin',
        name: 'Admin User'
    });

    const login = await request(app)
        .post('/api/login')
        .send({
            email: admin.email,
            password: 'Admin@123'
        });

    const experience = await Experience.create({
        name: 'Experience To Delete',
        location: 'Oxford',
        price: 25,
        rating: 4.5,
        description: 'Delete test'
    });

    const response = await request(app)
        .delete(`/api/admin/experiences/${experience._id}`)
        .set('Authorization', `Bearer ${login.body.token}`);

    expect(response.statusCode).toBe(200);

    const deleted = await Experience.findById(experience._id);

    expect(deleted).toBeNull();
});


// Test 18: Prevent deleting an experience with bookings
test('DELETE /api/admin/experiences/:id should reject experience with bookings', async () => {
    const User = require('../models/User');

    const admin = await User.findOne({
        role: 'admin',
        name: 'Admin User'
    });

    const login = await request(app)
        .post('/api/login')
        .send({
            email: admin.email,
            password: 'Admin@123'
        });

    const response = await request(app)
        .delete(`/api/admin/experiences/${experienceId}`)
        .set('Authorization', `Bearer ${login.body.token}`);

    expect(response.statusCode).toBe(400);

    const experience = await Experience.findById(experienceId);

    expect(experience).not.toBeNull();
});


// Test 19: Reject invalid booking details
test('POST /api/bookings should reject invalid booking details', async () => {
    const response = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
            name: 'Test User',
            email: testEmail,
            guests: 0,
            date: '2027-01-20',
            experienceId: experienceId
        });

    expect(response.statusCode).toBe(400);
});


// Test 20: Reject invalid login credentials
test('POST /api/login should reject incorrect password', async () => {
    const response = await request(app)
        .post('/api/login')
        .send({
            email: testEmail,
            password: 'WrongPassword123'
        });

    expect(response.statusCode).toBe(400);
});
});