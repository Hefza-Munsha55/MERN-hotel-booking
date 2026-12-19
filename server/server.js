import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './configs/db.js';
import authRouter from './routes/authRoutes.js';
import userRouter from './routes/userRoutes.js';
import hotelRouter from './routes/hotelRoutes.js';
import connectCloudinary from './configs/cloudinary.js';
import roomRouter from './routes/roomRoutes.js';
import bookingRouter from './routes/bookingRoutes.js';
import reportRouter from './routes/reportRoutes.js';
import { stripeWebhooks } from './controllers/stripeWebhooks.js';

const isVercel = Boolean(process.env.VERCEL);

// Vercel supplies environment variables through its project settings. Load dotenv
// files only for local development.
if (!isVercel) {
    dotenv.config({ path: ['.env.local', '.env'] });
}

if (!isVercel) {
    connectDB().catch((err) => console.error('Initial DB connection failed:', err.message));
}
connectCloudinary();

const app = express();

// Middleware
const allowedOrigins = [process.env.CLIENT_URL, process.env.FRONTEND_URL]
    .filter(Boolean)
    .flatMap((value) => value.split(','))
    .map((origin) => origin.trim())
    .map((origin) => origin.replace(/\/+$/, ''))
    .filter(Boolean);
if (!allowedOrigins.length && !isVercel) allowedOrigins.push('http://localhost:5173');
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ''))) return callback(null, true);
        const error = new Error('Origin is not allowed by CORS');
        error.status = 403;
        return callback(error);
    },
    credentials: true,
}));

// Ensure MongoDB is connected on serverless cold starts
app.use(async (req, res, next) => {
    if (req.path === '/') return next();
    try {
        await connectDB();
        return next();
    } catch {
        return res.status(503).json({ success: false, message: 'Database connection unavailable' });
    }
});

// Stripe needs the untouched request body, so keep this route before express.json.
app.post('/api/stripe', express.raw({ type: 'application/json' }), stripeWebhooks);
app.use(express.json());

// Serve locally uploaded images when running outside Vercel
if (!process.env.VERCEL) {
    app.use('/uploads', express.static(path.resolve('uploads')));
}

app.get('/', (req, res) => res.send('API is working'));
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/hotels', hotelRouter);
app.use('/api/rooms', roomRouter);
app.use('/api/bookings', bookingRouter);
app.use('/api/reports', reportRouter);

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.name === 'ValidationError' || error.name === 'CastError'
        ? 400
        : error.code === 11000 ? 409 : Number(error.status || error.statusCode) || 500;
    console.error('Unhandled API error:', error.message);
    return res.status(status).json({
        success: false,
        message: status >= 500 ? 'An unexpected server error occurred' : error.message,
    });
});

const PORT = process.env.PORT || 5000;

if (!isVercel) {
    app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
}

export default app;
