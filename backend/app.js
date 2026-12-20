const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const Experience = require('./models/Experience');
const Booking = require('./models/Booking');
const User = require('./models/User');

const app = express();

app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'outingly_dev_secret_change_me';

// =====================================
// AUTHENTICATION MIDDLEWARE
// =====================================

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'Access denied. Please log in.'
        });
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({
                message: 'Invalid or expired token.'
            });
        }

        req.userId = decoded.userId;
        next();
    });
};

// =====================================
// ADMIN MIDDLEWARE
// =====================================

const authenticateAdmin = async (req, res, next) => {
    try {
        const user = await User.findById(req.userId);

        if (!user || user.role !== 'admin') {
            return res.status(403).json({
                message: 'Access denied. Admin privileges required.'
            });
        }

        req.admin = user;
        next();

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// =====================================
// EXPERIENCE APIs
// =====================================

// Get all experiences
app.get('/api/experiences', async (req, res) => {
    try {
        const experiences = await Experience.find();
        res.json(experiences);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// BOOKING APIs
// =====================================

// Create booking
app.post('/api/bookings', authenticateToken, async (req, res) => {
    try {
        const { name, email, guests, date, experienceId } = req.body;

        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found. Please log in again.'
            });
        }

        const experience = await Experience.findById(experienceId);

        if (!experience) {
            return res.status(404).json({
                message: 'Experience not found.'
            });
        }

        const guestNumber = Number(guests);

        if (!Number.isInteger(guestNumber) ||
            guestNumber < 1 ||
            guestNumber > 10) {
            return res.status(400).json({
                message: 'Guest count must be between 1 and 10.'
            });
        }

        const totalPrice = experience.price * guestNumber;

        const newBooking = new Booking({
            userId: user._id,
            name,
            email,
            guests: guestNumber,
            date,
            experienceId,
            totalPrice
        });

        const savedBooking = await newBooking.save();

        res.status(201).json({
            message: 'Booking created successfully!',
            booking: savedBooking
        });

    } catch (error) {
        console.error('Booking creation error:', error);
        res.status(500).json({ message: error.message });
    }
});

// Get all bookings
app.get('/api/bookings', async (req, res) => {
    try {
        const bookings = await Booking.find().populate('experienceId');
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get logged-in user's bookings
app.get('/api/my-bookings', authenticateToken, async (req, res) => {
    try {
        const bookings = await Booking.find({
            userId: req.userId
        }).populate('experienceId');

        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Cancel own booking
app.delete('/api/my-bookings/:id', authenticateToken, async (req, res) => {
    try {
        const booking = await Booking.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.userId
            },
            { $set: { status: 'Cancelled' } },
            { new: true }
        );

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found.'
            });
        }

        res.json({
            message: 'Booking cancelled successfully!',
            booking
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// ADMIN APIs
// =====================================

// Admin dashboard statistics
app.get(
    '/api/admin/dashboard',
    authenticateToken,
    authenticateAdmin,
    async (req, res) => {
        try {
            const totalUsers = await User.countDocuments();
            const totalBookings = await Booking.countDocuments();

            const confirmedBookings = await Booking.countDocuments({
                status: 'Confirmed'
            });

            const cancelledBookings = await Booking.countDocuments({
                status: 'Cancelled'
            });

            const revenueResult = await Booking.aggregate([
                { $match: { status: 'Confirmed' } },
                {
                    $group: {
                        _id: null,
                        totalRevenue: { $sum: '$totalPrice' }
                    }
                }
            ]);

            const totalRevenue = revenueResult.length > 0
                ? revenueResult[0].totalRevenue
                : 0;

            res.json({
                totalUsers,
                totalBookings,
                confirmedBookings,
                cancelledBookings,
                totalRevenue
            });

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

// Get all bookings for admin
app.get(
    '/api/admin/bookings',
    authenticateToken,
    authenticateAdmin,
    async (req, res) => {
        try {
            const bookings = await Booking.find()
                .populate('userId', 'name email')
                .populate('experienceId', 'name location image price')
                .sort({ createdAt: -1 });

            res.json(bookings);

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

// Admin cancel any booking
app.delete(
    '/api/admin/bookings/:id',
    authenticateToken,
    authenticateAdmin,
    async (req, res) => {
        try {
            const booking = await Booking.findByIdAndUpdate(
                req.params.id,
                { $set: { status: 'Cancelled' } },
                { new: true }
            );

            if (!booking) {
                return res.status(404).json({
                    message: 'Booking not found.'
                });
            }

            res.json({
                message: 'Booking cancelled successfully!',
                booking
            });

        } catch (error) {
            console.error('Admin cancellation error:', error);
            res.status(500).json({ message: error.message });
        }
    }
);

// Admin update booking status
app.patch(
    '/api/admin/bookings/:id/status',
    authenticateToken,
    authenticateAdmin,
    async (req, res) => {
        try {
            const { status } = req.body;

            const allowedStatuses = [
                'Confirmed',
                'Cancelled',
                'Completed'
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    message: 'Invalid booking status.'
                });
            }

            const booking = await Booking.findByIdAndUpdate(
                req.params.id,
                { $set: { status } },
                { new: true, runValidators: true }
            );

            if (!booking) {
                return res.status(404).json({
                    message: 'Booking not found.'
                });
            }

            res.json({
                message: 'Booking status updated successfully!',
                booking
            });

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

// Get all registered users
app.get(
    '/api/admin/users',
    authenticateToken,
    authenticateAdmin,
    async (req, res) => {
        try {
            const users = await User.find()
                .select('-password')
                .sort({ createdAt: -1 });

            res.json(users);

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

// =====================================
// ADD NEW EXPERIENCE (ADMIN ONLY)
// =====================================

app.post(
    '/api/admin/experiences',
    authenticateToken,
    authenticateAdmin,
    async (req, res) => {
        try {
            const {
                name,
                location,
                price,
                rating,
                image,
                description
            } = req.body;

            if (!name || !location || !image || !description) {
                return res.status(400).json({
                    message: 'Please fill in all required fields.'
                });
            }

            const experiencePrice = Number(price);
            const experienceRating = Number(rating);

            if (!Number.isFinite(experiencePrice) || experiencePrice <= 0) {
                return res.status(400).json({
                    message: 'Price must be greater than zero.'
                });
            }

            if (
                !Number.isFinite(experienceRating) ||
                experienceRating < 0 ||
                experienceRating > 5
            ) {
                return res.status(400).json({
                    message: 'Rating must be between 0 and 5.'
                });
            }

            const existingExperience = await Experience.findOne({
                name: { $regex: `^${name.trim()}$`, $options: 'i' }
            });

            if (existingExperience) {
                return res.status(400).json({
                    message: 'This experience already exists.'
                });
            }

            const newExperience = new Experience({
                name,
                location,
                price: experiencePrice,
                rating: experienceRating,
                image,
                description
            });

            const savedExperience = await newExperience.save();

            res.status(201).json({
                message: 'Experience added successfully!',
                experience: savedExperience
            });

        } catch (error) {
            console.error('Add experience error:', error);

            res.status(500).json({
                message: error.message
            });
        }
    }
);

// =====================================
// UPDATE EXPERIENCE (ADMIN ONLY)
// =====================================

app.put(
    '/api/admin/experiences/:id',
    authenticateToken,
    authenticateAdmin,
    async (req, res) => {
        try {
            const {
                name,
                location,
                price,
                rating,
                image,
                description
            } = req.body;

            if (!name || !location || !image || !description) {
                return res.status(400).json({
                    message: 'Please fill in all required fields.'
                });
            }

            const experiencePrice = Number(price);
            const experienceRating = Number(rating);

            if (!Number.isFinite(experiencePrice) || experiencePrice <= 0) {
                return res.status(400).json({
                    message: 'Price must be greater than zero.'
                });
            }

            if (
                !Number.isFinite(experienceRating) ||
                experienceRating < 0 ||
                experienceRating > 5
            ) {
                return res.status(400).json({
                    message: 'Rating must be between 0 and 5.'
                });
            }

            const duplicate = await Experience.findOne({
                _id: { $ne: req.params.id },
                name: { $regex: `^${name.trim()}$`, $options: 'i' }
            });

            if (duplicate) {
                return res.status(400).json({
                    message: 'Another experience with this name already exists.'
                });
            }

            const updatedExperience = await Experience.findByIdAndUpdate(
                req.params.id,
                {
                    name: name.trim(),
                    location,
                    price: experiencePrice,
                    rating: experienceRating,
                    image,
                    description
                },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!updatedExperience) {
                return res.status(404).json({
                    message: 'Experience not found.'
                });
            }

            res.json({
                message: 'Experience updated successfully!',
                experience: updatedExperience
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// =====================================
// DELETE EXPERIENCE (ADMIN ONLY)
// =====================================

app.delete(
    '/api/admin/experiences/:id',
    authenticateToken,
    authenticateAdmin,
    async (req, res) => {
        try {
            const experience = await Experience.findById(req.params.id);

            if (!experience) {
                return res.status(404).json({
                    message: 'Experience not found.'
                });
            }

            // Protect experiences linked to existing bookings
            const existingBooking = await Booking.exists({
                experienceId: experience._id
            });

            if (existingBooking) {
                return res.status(400).json({
                    message: 'Cannot delete this experience because bookings already exist.'
                });
            }

            await Experience.findByIdAndDelete(req.params.id);

            res.json({
                message: 'Experience deleted successfully!'
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// =====================================
// AUTHENTICATION APIs
// =====================================

// User registration
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Name, email and password are required.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(400).json({
                message: 'Email already registered.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: 'User registered successfully!'
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// User login
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required.'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(400).json({
                message: 'Invalid email or password.'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(400).json({
                message: 'Invalid email or password.'
            });
        }

        const token = jwt.sign(
            { userId: user._id },
            JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            message: 'Login successful!',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = app;
