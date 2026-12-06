// GET /api/user
export const getUserData = async (req, res) => {
    try {
        const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
        const userEmail = req.user?.email?.trim().toLowerCase();
        const role = ownerEmail && userEmail === ownerEmail ? 'hotelOwner' : (req.user?.role || 'user');
        const recentSearchedCities = Array.isArray(req.user?.recentSearchedCities)
            ? req.user.recentSearchedCities
            : [];

        return res.json({ success: true, role, recentSearchedCities });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/user/store-recent-search
export const storeRecentSearchedCities = async (req, res) => {
    try {
        const recentSearchedCity = String(req.body?.recentSearchedCity || '').trim();
        if (!recentSearchedCity) {
            return res.status(400).json({ success: false, message: 'City name is required' });
        }

        const user = req.user;
        const currentCities = Array.isArray(user.recentSearchedCities) ? user.recentSearchedCities : [];
        const deduped = currentCities.filter(
            (city) => city.toLowerCase() !== recentSearchedCity.toLowerCase()
        );
        deduped.push(recentSearchedCity);

        user.recentSearchedCities = deduped.slice(-3);
        await user.save();

        return res.json({ success: true, message: 'Recent search saved', recentSearchedCities: user.recentSearchedCities });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
