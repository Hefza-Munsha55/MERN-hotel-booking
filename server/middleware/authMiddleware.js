import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const tokenSecret = () => process.env.JWT_SECRET || process.env.SESSION_SECRET;

export const createToken = (user) => {
    const secret = tokenSecret();
    if (!secret || Buffer.byteLength(secret) < 32) throw new Error('JWT_SECRET must contain at least 32 characters');
    return jwt.sign({ sub: user._id }, secret, { algorithm: 'HS256', expiresIn: '7d' });
};

export const verifyToken = (token) => {
    const secret = tokenSecret();
    if (!secret || Buffer.byteLength(secret) < 32) throw new Error('JWT_SECRET must contain at least 32 characters');
    return jwt.verify(token, secret, { algorithms: ['HS256'] });
};

export const protect = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
        if (!token) return res.status(401).json({ success: false, message: 'Please sign in to continue' });
        if (!tokenSecret() || Buffer.byteLength(tokenSecret()) < 32) {
            return res.status(503).json({ success: false, message: 'Authentication is not configured on the server' });
        }
        const payload = verifyToken(token);
        const user = await User.findById(payload.sub);
        if (!user) return res.status(401).json({ success: false, message: 'Account not found. Please sign in again.' });
        req.authUserId = user._id;
        req.user = user;
        req.isGuest = false;
        return next();
    } catch (error) {
        console.error('Auth middleware error:', error.message);
        return res.status(401).json({ success: false, message: 'Authentication failed' });
    }
};

export const requireRole = (...roles) => (req, res, next) => {
    if (!req.user) return res.status(401).json({ success: false, message: 'Please sign in to continue' });
    if (!roles.includes(req.user.role)) {
        return res.status(403).json({ success: false, message: 'You do not have permission to perform this action' });
    }
    return next();
};
