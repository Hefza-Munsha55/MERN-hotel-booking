import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
    user: { type: String, ref: 'User', required: true },
    room: { type: String, ref: 'Room', required: true },
    hotel: { type: String, ref: 'Hotel', required: true },

    // Readable names for MongoDB and spreadsheet exports
    guestName: { type: String, trim: true },
    guestEmail: { type: String, trim: true, default: '' },
    guestPhone: { type: String, trim: true, default: '' },
    roomName: { type: String, trim: true },
    hotelName: { type: String, trim: true },

    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    totalPrice: { type: Number, required: true },
    guests: { type: Number, required: true },
    adults: { type: Number, required: true, default: 1 },
    children: { type: Number, required: true, default: 0 },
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
    specialRequests: { type: String, trim: true, default: '' },
    isPaid: { type: Boolean, default: false },
    isRefunded: { type: Boolean, default: false },

}, { timestamps: true });

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;