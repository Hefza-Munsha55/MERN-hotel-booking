import mongoose from 'mongoose';

const userSchema = mongoose.Schema({
    _id: { type: String, required: true },
    username: { type: String, required: true, default: 'Guest', trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false },
    image: { type: String, default: '' },
    role: { type: String, enum: ['user', 'hotelOwner', 'admin'], default: 'user' },
    recentSearchedCities: [{ type: String }],
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

export default User;
