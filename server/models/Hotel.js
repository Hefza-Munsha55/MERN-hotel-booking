import mongoose from 'mongoose';

const hotelSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 120 },
    address: { type: String, required: true, trim: true, maxlength: 300 },
    contact: { type: String, required: true, trim: true, maxlength: 40 },
    owner: { type: String, required: true, ref: 'User' },
    city: { type: String, required: true, trim: true, maxlength: 100 },

}, { timestamps: true });

const Hotel = mongoose.model('Hotel', hotelSchema);

export default Hotel;
