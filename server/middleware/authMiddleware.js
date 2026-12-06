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

// Middleware to check if user is authenticated and ensure a local MongoDB User record exists
export const protect = async (req, res, next) => {
    try {
        const auth = getAuth(req);
        const userId = auth?.userId;

        if (!userId) {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }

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
                { new: true, upsert: true }
            );
        }

        req.authUserId = userId;
        req.user = user;
        return next();
    } catch (error) {
        console.error('Auth middleware error:', error.message);
        return res.status(401).json({ success: false, message: 'Authentication failed' });
    }
};
