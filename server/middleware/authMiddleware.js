import crypto from 'crypto';
import { clerkClient, getAuth } from '@clerk/express';
import User from '../models/User.js';

const buildUserPayload = (userId, clerkUser) => {
    const primaryEmail =
        clerkUser?.emailAddresses?.find((item) => item.id === clerkUser.primaryEmailAddressId)?.emailAddress ||
        clerkUser?.emailAddresses?.[0]?.emailAddress ||
        `${userId}@guest.local`;

    const fullName = [clerkUser?.firstName, clerkUser?.lastName]
        .filter(Boolean)
        .join(' ')
        .trim();

    const username = fullName || clerkUser?.username || primaryEmail.split('@')[0] || 'Guest';
    const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
    const role = ownerEmail && primaryEmail.trim().toLowerCase() === ownerEmail ? 'hotelOwner' : 'user';

    return {
        _id: userId,
        username,
        email: primaryEmail,
        image: clerkUser?.imageUrl || '',
        role,
        recentSearchedCities: [],
    };
};

const ensureClerkUser = async (userId) => {
    let user = await User.findById(userId);

    if (!user) {
        let clerkUser = null;
        try {
            clerkUser = await clerkClient.users.getUser(userId);
        } catch (clerkError) {
            console.warn('Could not fetch Clerk user profile, creating fallback:', clerkError.message);
        }

        const userData = buildUserPayload(userId, clerkUser);
        user = await User.findOneAndUpdate(
            { _id: userId },
            { $setOnInsert: userData },
            { returnDocument: 'after', upsert: true }
        );
    }

    return user;
};

const sanitizeGuestId = (rawId) => {
    const cleaned = String(rawId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (cleaned.length >= 6 && cleaned.length <= 80) {
        return cleaned.startsWith('guest') ? cleaned : `guest_${cleaned}`;
    }
    return `guest_${crypto.randomUUID()}`;
};

// Middleware to check if user is authenticated and ensure a local MongoDB User record exists
export const protect = async (req, res, next) => {
    try {
        const auth = getAuth(req);
        const userId = auth?.userId;

        if (!userId) {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }

        const user = await ensureClerkUser(userId);

        req.authUserId = userId;
        req.user = user;
        req.isGuest = false;
        return next();
    } catch (error) {
        console.error('Auth middleware error:', error.message);
        return res.status(401).json({ success: false, message: 'Authentication failed' });
    }
};

// Optional auth middleware: uses Clerk user when signed in, or falls back to a guest session
export const optionalProtect = async (req, res, next) => {
    try {
        let userId = null;
        try {
            const auth = getAuth(req);
            userId = auth?.userId || null;
        } catch {
            userId = null;
        }

        if (userId) {
            const user = await ensureClerkUser(userId);
            req.authUserId = userId;
            req.user = user;
            req.isGuest = false;
            return next();
        }

        const rawGuestId = req.headers['x-guest-id'] || req.body?.guestId || req.query?.guestId;
        const guestId = sanitizeGuestId(rawGuestId);
        const guestName = String(req.body?.guestName || '').trim();
        const guestEmail = String(req.body?.guestEmail || '').trim();

        const updateOps = {
            $setOnInsert: {
                _id: guestId,
                role: 'user',
                image: '',
                recentSearchedCities: [],
                username: guestName || 'Guest',
                email: guestEmail || `${guestId}@guest.local`,
            },
        };

        const setUpdates = {};
        if (guestName) setUpdates.username = guestName;
        if (guestEmail) setUpdates.email = guestEmail;
        if (Object.keys(setUpdates).length > 0) {
            updateOps.$set = setUpdates;
            if (guestName) delete updateOps.$setOnInsert.username;
            if (guestEmail) delete updateOps.$setOnInsert.email;
        }

        const guestUser = await User.findOneAndUpdate(
            { _id: guestId },
            updateOps,
            { returnDocument: 'after', upsert: true }
        );

        req.authUserId = guestId;
        req.user = guestUser;
        req.isGuest = true;
        req.guestId = guestId;
        return next();
    } catch (error) {
        console.error('Optional auth middleware error:', error.message);
        return res.status(500).json({ success: false, message: 'Unable to initialize guest session' });
    }
};
