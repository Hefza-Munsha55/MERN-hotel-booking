import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
    user: { type: String, ref: 'User', required: true },
    room: { type: String, ref: 'Room', required: true },
    hotel: { type: String, ref: 'Hotel', required: true },

    // Readable names for MongoDB and spreadsheet exports
    guestName: { type: String, trim: true, maxlength: 120 },
    guestEmail: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
    guestPhone: { type: String, trim: true, maxlength: 40, default: '' },
    roomName: { type: String, trim: true },
    hotelName: { type: String, trim: true },

    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    totalPrice: { type: Number, required: true, min: 0 },
    guests: { type: Number, required: true, min: 1, max: 30 },
    adults: { type: Number, required: true, default: 1, min: 1, max: 30 },
    children: { type: Number, required: true, default: 0, min: 0, max: 30 },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled'],
        default: 'pending',
    },
    paymentMethod: {
        type: String,
        required: true,
        default: 'Pay At Hotel',
    },
    specialRequests: { type: String, trim: true, maxlength: 2000, default: '' },
    isPaid: { type: Boolean, default: false },
    isRefunded: { type: Boolean, default: false },

}, { timestamps: true });

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
