const express = require('express');
const router = express.Router();
const Room = require('../models/room');

// In-memory fallback data if MongoDB is not connected
const fallbackRooms = [
    { type: 'Deluxe Room', price: 3500, available: 5, capacity: 2, amenities: ['WiFi','AC','TV'], image: 'https://placehold.co/400x250/0d6efd/ffffff?text=Deluxe+Room' },
    { type: 'Family Suite', price: 5200, available: 3, capacity: 4, amenities: ['WiFi','AC','TV','Kitchenette'], image: 'https://placehold.co/400x250/20c997/ffffff?text=Family+Suite' },
    { type: 'Luxury Villa', price: 8500, available: 2, capacity: 6, amenities: ['WiFi','Pool','AC','Sea View'], image: 'https://placehold.co/400x250/f59e0b/ffffff?text=Luxury+Villa' }
];

function usingDb() {
    try {
        const state = require('mongoose').connection.readyState; // 1 = connected
        return state === 1;
    } catch (_) {
        return false;
    }
}

// Get all rooms
router.get('/rooms', async (req, res) => {
    try {
        if (usingDb()) {
            const rooms = await Room.find();
            return res.json(rooms);
        }
        return res.json(fallbackRooms);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Search hotels/rooms
router.get('/hotels', async (req, res) => {
    try {
        const { destination, checkIn, checkOut, guests } = req.query;
        if (usingDb()) {
            const query = {};
            if (destination) query.type = new RegExp(destination, 'i');
            if (guests) query.capacity = { $gte: parseInt(guests) };
            const rooms = await Room.find(query);
            return res.json(rooms);
        } else {
            let rooms = [...fallbackRooms];
            if (destination) {
                const re = new RegExp(destination, 'i');
                rooms = rooms.filter(r => re.test(r.type));
            }
            if (guests) {
                rooms = rooms.filter(r => r.capacity >= parseInt(guests));
            }
            return res.json(rooms);
        }
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Book a room
router.post('/book', async (req, res) => {
    try {
        const { type, nights } = req.body;
        if (usingDb()) {
            const room = await Room.findOne({ type, available: { $gt: 0 } });
            if (!room) {
                return res.json({ success: false, msg: 'No rooms available' });
            }
            room.available--;
            await room.save();
            return res.json({ success: true, total: room.price * nights });
        } else {
            const idx = fallbackRooms.findIndex(r => r.type === type && r.available > 0);
            if (idx === -1) return res.json({ success: false, msg: 'No rooms available' });
            fallbackRooms[idx].available -= 1;
            return res.json({ success: true, total: fallbackRooms[idx].price * nights });
        }
    } catch (error) {
        res.status(500).json({ success: false, msg: 'Internal server error' });
    }
});

module.exports = router;