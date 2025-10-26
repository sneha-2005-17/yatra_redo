const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    available: {
        type: Number,
        required: true,
        min: 0
    },
    capacity: {
        type: Number,
        required: true,
        default: 2
    },
    amenities: [{
        type: String
    }],
    image: {
        type: String
    }
});

module.exports = mongoose.model('Room', roomSchema);