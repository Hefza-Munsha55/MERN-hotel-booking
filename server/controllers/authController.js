import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { createToken } from '../middleware/authMiddleware.js';

export const hashPassword = (password) => bcrypt.hash(password, 12);
export const verifyPassword = (password, storedHash) => bcrypt.compare(password, storedHash);

const authResponse = (res, user, status = 200) => res.status(status).json({
    success: true,
    token: createToken(user),
    user: { id: user._id, username: user.username, email: user.email, image: user.image, role: user.role },
});

export const register = async (req, res) => {
    try {
        const username = String(req.body?.username || '').trim();
        const email = String(req.body?.email || '').trim().toLowerCase();
        const password = String(req.body?.password || '');
        if (!username || username.length > 120 || !email || email.length > 254 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({ success: false, message: 'Enter your name, a valid email, and a password between 8 and 72 characters.' });
        }
        const existingUser = await User.findOne({ email }).select('+passwordHash');
        if (existingUser?.passwordHash) return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
        if (existingUser) {
            existingUser.username = username;
            existingUser.passwordHash = await hashPassword(password);
            await existingUser.save();
            return authResponse(res, existingUser, 200);
        }
        const user = await User.create({
            _id: crypto.randomUUID(), username, email, passwordHash: await hashPassword(password), image: '',
            role: 'user', recentSearchedCities: [],
        });
        return authResponse(res, user, 201);
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
        console.error('Registration error:', error.message);
        return res.status(500).json({ success: false, message: 'Unable to create account right now.' });
    }
};

export const login = async (req, res) => {
    try {
        const email = String(req.body?.email || '').trim().toLowerCase();
        const password = String(req.body?.password || '');
        if (!email || email.length > 254 || !password || Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({ success: false, message: 'Enter a valid email and password.' });
        }
        const user = await User.findOne({ email }).select('+passwordHash');
        if (!user || !(await verifyPassword(password, user.passwordHash))) {
            return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
        }
        return authResponse(res, user);
    } catch (error) {
        console.error('Login error:', error.message);
        return res.status(500).json({ success: false, message: 'Unable to sign in right now.' });
    }
};
