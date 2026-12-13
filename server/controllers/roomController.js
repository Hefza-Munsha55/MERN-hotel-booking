import fs from 'fs';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary';
import Hotel from '../models/Hotel.js';
import Room from '../models/Room.js';
import Booking from '../models/Booking.js';

const hasCloudinaryConfig = () => Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);

const uploadRoomImages = async (files = [], req) => {
    if (!files.length) return [];

    if (hasCloudinaryConfig()) {
        return Promise.all(
            files.map(async (file) => {
                const response = await cloudinary.uploader.upload(file.path);
                return response.secure_url;
            })
        );
    }

    if (process.env.VERCEL) {
        return files.map((file) => {
            const data = fs.readFileSync(file.path);
            const mimeType = file.mimetype || 'image/jpeg';
            try { fs.unlinkSync(file.path); } catch { /* ignore temp cleanup failure */ }
            return `data:${mimeType};base64,${data.toString('base64')}`;
        });
    }

    // Local fallback when Cloudinary env vars are not configured
    const uploadsDir = path.resolve('uploads');
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    return files.map((file) => {
        const ext = path.extname(file.originalname || '') || '.jpg';
        const filename = `room-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        const destPath = path.join(uploadsDir, filename);
        fs.copyFileSync(file.path, destPath);
        try { fs.unlinkSync(file.path); } catch { /* ignore temp cleanup failure */ }
        return `${baseUrl}/uploads/${filename}`;
    });
};

const findOwnerHotel = async (req) => {
    const ownerId = req.authUserId || req.user?._id;
    let hotel = await Hotel.findOne({ owner: ownerId });
    if (!hotel && req.user?.role === 'hotelOwner') {
        hotel = await Hotel.findOne();
    }
    return hotel;
};

// API to create a new room for a hotel
export const createRoom = async (req, res) => {
    try {
        const { roomType, pricePerNight, amenities, description, maxGuests, bedType, sizeSqm } = req.body;
        const hotel = await findOwnerHotel(req);

        if (!hotel) {
            return res.status(404).json({ success: false, message: 'No hotel registered for this owner account' });
        }

        if (!roomType?.trim()) {
            return res.status(400).json({ success: false, message: 'Room name is required' });
        }

        const numericPrice = Number(pricePerNight);
        if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
            return res.status(400).json({ success: false, message: 'Please enter a valid nightly price' });
        }

        const files = req.files || [];
        if (files.length === 0) {
            return res.status(400).json({ success: false, message: 'Please upload at least one room image' });
        }

        let parsedAmenities = [];
        try {
            parsedAmenities = typeof amenities === 'string' ? JSON.parse(amenities) : (amenities || []);
        } catch {
            parsedAmenities = [];
        }

        const images = await uploadRoomImages(files, req);

        const room = await Room.create({
            hotel: hotel._id,
            hotelName: hotel.name,
            roomType: roomType.trim(),
            pricePerNight: numericPrice,
            amenities: Array.isArray(parsedAmenities) ? parsedAmenities : [],
            images,
            description: String(description || '').trim(),
            maxGuests: Number(maxGuests) > 0 ? Number(maxGuests) : 4,
            bedType: String(bedType || 'King Bed').trim(),
            sizeSqm: Number(sizeSqm) > 0 ? Number(sizeSqm) : 32,
        });

        return res.json({ success: true, message: 'Room created successfully', room });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// API to get all available rooms (optionally filtered by check-in/check-out availability)
export const getRooms = async (req, res) => {
    try {
        const { checkInDate, checkOutDate } = req.query;

        const rooms = await Room.find({ isAvailable: true })
            .populate({
                path: 'hotel',
                populate: {
                    path: 'owner',
                    select: 'image username email',
                },
            })
            .sort({ createdAt: -1 })
            .lean();

        let unavailableRoomIds = new Set();

        if (checkInDate && checkOutDate) {
            const checkIn = new Date(checkInDate);
            const checkOut = new Date(checkOutDate);

            if (!Number.isNaN(checkIn.getTime()) && !Number.isNaN(checkOut.getTime()) && checkOut > checkIn) {
                const overlappingBookings = await Booking.find({
                    status: { $ne: 'cancelled' },
                    checkInDate: { $lt: checkOut },
                    checkOutDate: { $gt: checkIn },
                }).select('room').lean();

                unavailableRoomIds = new Set(overlappingBookings.map((item) => String(item.room)));
            }
        }

        const enrichedRooms = rooms.map((room) => ({
            ...room,
            isAvailableForDates: !unavailableRoomIds.has(String(room._id)),
        }));

        return res.json({ success: true, rooms: enrichedRooms });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// API to get single room details by ID
export const getRoomById = async (req, res) => {
    try {
        const room = await Room.findById(req.params.roomId)
            .populate({
                path: 'hotel',
                populate: {
                    path: 'owner',
                    select: 'image username email',
                },
            })
            .lean();

        if (!room) {
            return res.status(404).json({ success: false, message: 'Room not found' });
        }

        return res.json({ success: true, room });
    } catch (error) {
        return res.status(400).json({ success: false, message: error.message || 'Invalid room ID' });
    }
};

// API to get all rooms for a specific hotel owner
export const getOwnerRooms = async (req, res) => {
    try {
        const hotelData = await findOwnerHotel(req);
        if (!hotelData) {
            return res.json({ success: true, rooms: [], hasHotel: false });
        }

        const rooms = await Room.find({ hotel: hotelData._id.toString() })
            .populate('hotel')
            .sort({ createdAt: -1 });

        return res.json({ success: true, rooms, hasHotel: true });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// API to toggle availability of a room
export const toggleRoomAvailability = async (req, res) => {
    try {
        const { roomId } = req.body;
        const hotel = await findOwnerHotel(req);

        if (!hotel) {
            return res.status(403).json({ success: false, message: 'Hotel owner not found' });
        }

        const roomData = await Room.findOne({ _id: roomId, hotel: hotel._id.toString() });
        if (!roomData) {
            return res.status(404).json({ success: false, message: 'Room not found or access denied' });
        }

        roomData.isAvailable = !roomData.isAvailable;
        await roomData.save();

        return res.json({ success: true, message: 'Room availability updated', isAvailable: roomData.isAvailable });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const updateRoom = async (req, res) => {
    try {
        const hotel = await findOwnerHotel(req);

        if (!hotel) {
            return res.status(403).json({ success: false, message: 'Hotel owner not found' });
        }

        const room = await Room.findOne({
            _id: req.params.roomId,
            hotel: hotel._id.toString(),
        });

        if (!room) {
            return res.status(404).json({ success: false, message: 'Room not found or access denied' });
        }

        const roomType = String(req.body.roomType || '').trim();
        const pricePerNight = Number(req.body.pricePerNight);

        if (!roomType) {
            return res.status(400).json({ success: false, message: 'Room name is required' });
        }

        if (!Number.isFinite(pricePerNight) || pricePerNight <= 0) {
            return res.status(400).json({ success: false, message: 'Please enter a valid room price' });
        }

        let amenities;
        let requestedKeptImages;

        try {
            amenities = JSON.parse(req.body.amenities);
            requestedKeptImages = req.body.keptImages === undefined
                ? (room.images || [])
                : JSON.parse(req.body.keptImages);
        } catch {
            return res.status(400).json({ success: false, message: 'Invalid amenities or image data' });
        }

        if (!Array.isArray(amenities) || !Array.isArray(requestedKeptImages)) {
            return res.status(400).json({ success: false, message: 'Invalid amenities or image data' });
        }

        const existingImages = Array.isArray(room.images) ? room.images : [];
        const keptImages = [...new Set(
            requestedKeptImages.filter((image) => typeof image === 'string' && existingImages.includes(image))
        )];
        const files = req.files || [];

        if (keptImages.length + files.length > 4) {
            return res.status(400).json({ success: false, message: 'A room can have up to 4 images' });
        }

        if (keptImages.length + files.length === 0) {
            return res.status(400).json({ success: false, message: 'Please keep or upload at least one room image' });
        }

        const uploadedImages = await uploadRoomImages(files, req);

        room.roomType = roomType;
        room.pricePerNight = pricePerNight;
        room.amenities = amenities.filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean);
        room.images = [...keptImages, ...uploadedImages];

        if (req.body.description !== undefined) room.description = String(req.body.description).trim();
        if (req.body.maxGuests !== undefined && Number(req.body.maxGuests) > 0) room.maxGuests = Number(req.body.maxGuests);
        if (req.body.bedType !== undefined && req.body.bedType.trim()) room.bedType = String(req.body.bedType).trim();
        if (req.body.sizeSqm !== undefined && Number(req.body.sizeSqm) > 0) room.sizeSqm = Number(req.body.sizeSqm);

        await room.save();

        return res.json({ success: true, message: 'Room updated successfully', room });
    } catch (error) {
        console.error('Update room error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to update room' });
    }
};

// Check Booking impact before room deletion
export const getRoomBookingImpact = async (req, res) => {
    try {
        const hotel = await findOwnerHotel(req);

        if (!hotel) {
            return res.status(403).json({ success: false, message: 'Hotel owner not found' });
        }

        const room = await Room.findOne({
            _id: req.params.roomId,
            hotel: hotel._id.toString(),
        });

        if (!room) {
            return res.status(404).json({ success: false, message: 'Room not found or access denied' });
        }

        const bookings = await Booking.find({ room: room._id.toString() })
            .select('_id checkInDate checkOutDate guests adults children totalPrice isPaid status createdAt')
            .sort({ createdAt: -1 })
            .lean();

        return res.json({
            success: true,
            roomId: room._id,
            bookingCount: bookings.length,
            bookings,
        });
    } catch (error) {
        console.error('Check room booking impact error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to check booking impact' });
    }
};

// Delete a room only if no Booking records reference it
export const deleteRoom = async (req, res) => {
    try {
        const hotel = await findOwnerHotel(req);

        if (!hotel) {
            return res.status(403).json({ success: false, message: 'Hotel owner not found' });
        }

        const room = await Room.findOne({
            _id: req.params.roomId,
            hotel: hotel._id.toString(),
        });

        if (!room) {
            return res.status(404).json({ success: false, message: 'Room not found or access denied' });
        }

        const bookings = await Booking.find({ room: room._id.toString() })
            .select('_id checkInDate checkOutDate guests adults children totalPrice isPaid status createdAt')
            .sort({ createdAt: -1 })
            .lean();

        if (bookings.length > 0) {
            return res.status(409).json({
                success: false,
                message: `This room cannot be deleted because ${bookings.length} Booking record(s) reference it. Set the room to unavailable instead.`,
                bookingCount: bookings.length,
                bookings,
            });
        }

        await Room.deleteOne({ _id: room._id });

        return res.json({ success: true, message: 'Room deleted successfully' });
    } catch (error) {
        console.error('Delete room error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to delete room' });
    }
};
