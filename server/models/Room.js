import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
    hotel: { type: String, ref: 'Hotel', required: true },
    hotelName: { type: String, trim: true, maxlength: 120 },
    roomType: { type: String, required: true, trim: true, maxlength: 120 },
    pricePerNight: { type: Number, required: true, min: 1 },
    amenities: { type: [{ type: String, trim: true, maxlength: 80 }], required: true },
    images: [{ type: String }],
    isAvailable: { type: Boolean, default: true },
    description: { type: String, default: '', maxlength: 2000 },
    maxGuests: { type: Number, default: 4, min: 1, max: 30 },
    sizeSqm: { type: Number, default: 32, min: 1, max: 10000 },
    bedType: { type: String, default: 'King Bed', trim: true, maxlength: 100 },
    discountPercent: { type: Number, default: 0, min: 0, max: 100 },
}, { timestamps: true });

const Room = mongoose.model('Room', roomSchema);

export default Room;
