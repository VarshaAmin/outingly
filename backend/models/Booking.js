const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    guests: {
        type: Number,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    experienceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Experience',
        required: true
    },
    totalPrice: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        default: 'Confirmed'
    },

    userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
}
}, {
    timestamps: true
});

module.exports = mongoose.model('Booking', bookingSchema);