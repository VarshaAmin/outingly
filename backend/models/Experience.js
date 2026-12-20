const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    rating: {
        type: Number,
        default: 0
    },
    image: {
        type: String
    },
    description: {
        type: String
    }
});

module.exports = mongoose.model('Experience', experienceSchema);