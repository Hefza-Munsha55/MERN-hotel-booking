import Hotel from '../models/Hotel.js';
import User from '../models/User.js';

export const registerHotel = async (req, res) => {
    try {
        const { name, address, contact, city } = req.body;
        const owner = req.authUserId || req.user?._id;

        if (!name?.trim() || !address?.trim() || !contact?.trim() || !city?.trim()) {
            return res.status(400).json({ success: false, message: 'All hotel fields are required' });
        }

        const existingHotel = await Hotel.findOne({ owner });
        if (existingHotel) {
            return res.json({ success: false, message: 'Hotel already registered for this account' });
        }

        const hotel = await Hotel.create({
            name: name.trim(),
            address: address.trim(),
            contact: contact.trim(),
            city: city.trim(),
            owner,
        });

        await User.findByIdAndUpdate(owner, { role: 'hotelOwner' });

        return res.json({ success: true, message: 'Hotel registered successfully', hotel });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getOwnerHotel = async (req, res) => {
    try {
        const ownerId = req.authUserId || req.user?._id;
        let hotel = await Hotel.findOne({ owner: ownerId });
        if (!hotel && req.user?.role === 'hotelOwner') {
            hotel = await Hotel.findOne();
        }
        return res.json({ success: true, hotel: hotel || null });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
