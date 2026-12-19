import mongoose from 'mongoose';

let cachedPromise = null;

const buildMongoUri = (rawUri = '') => {
    const trimmed = String(rawUri).trim();
    if (!trimmed) return trimmed;
    const [base, query] = trimmed.split('?');
    // Only append default db name if no db name is present in the URI path
    const hasDbName = /^mongodb(\+srv)?:\/\/[^/]+\/[^/]+/.test(base);
    if (hasDbName) return trimmed;
    const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
    return `${normalizedBase}/MERN_Hotel-Management-System${query ? `?${query}` : ''}`;
};

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!cachedPromise) {
        const mongoUri = process.env.MONGODB_URI;
        if (!mongoUri) {
            throw new Error('MONGODB_URI must be set in the server environment');
        }
        mongoose.connection.on('connected', () => console.log('Database Connected'));
        cachedPromise = mongoose.connect(buildMongoUri(mongoUri), {
            maxPoolSize: 10,
            minPoolSize: 0,
        })
            .catch((error) => {
                cachedPromise = null;
                console.error('Database connection error:', error.message);
                throw error;
            });
    }

    return cachedPromise;
};

export default connectDB;
