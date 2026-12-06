import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
    hotel: { type: String, ref: 'Hotel', required: true },
    hotelName: { type: String, trim: true },
    roomType: { type: String, required: true },
    pricePerNight: { type: Number, required: true },
    amenities: { type: Array, required: true },
    images: [{ type: String }],
    isAvailable: { type: Boolean, default: true },
    description: { type: String, default: '' },
    maxGuests: { type: Number, default: 4 },
    sizeSqm: { type: Number, default: 32 },
    bedType: { type: String, default: 'King Bed' },
    discountPercent: { type: Number, default: 0 },
}, { timestamps: true });

const Room = mongoose.model('Room', roomSchema);

export default Room;