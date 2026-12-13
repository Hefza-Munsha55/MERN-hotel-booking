import express from 'express';
import path from 'path';
import 'dotenv/config';
import cors from 'cors';
import connectDB from './configs/db.js';
import { clerkMiddleware } from '@clerk/express';
import clerkWebhooks from './controllers/clerkWebhooks.js';
import userRouter from './routes/userRoutes.js';
import hotelRouter from './routes/hotelRoutes.js';
import connectCloudinary from './configs/cloudinary.js';
import roomRouter from './routes/roomRoutes.js';
import bookingRouter from './routes/bookingRoutes.js';
import reportRouter from './routes/reportRoutes.js';
import { stripeWebhooks } from './controllers/stripeWebhooks.js';

connectDB().catch((err) => console.error('Initial DB connection failed:', err.message));
connectCloudinary();

const app = express();

// API to listen to Stripe Webhooks (must be before express.json)
app.post('/api/stripe', express.raw({ type: 'application/json' }), stripeWebhooks);

// Middleware
app.use(cors());
app.use(express.json());
app.use(clerkMiddleware());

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

// Serve locally uploaded images when running outside Vercel
if (!process.env.VERCEL) {
    app.use('/uploads', express.static(path.resolve('uploads')));
}

// API to listen to Clerk Webhooks
app.use('/api/clerk', clerkWebhooks);

app.get('/', (req, res) => res.send('API is working'));
app.use('/api/user', userRouter);
app.use('/api/hotels', hotelRouter);
app.use('/api/rooms', roomRouter);
app.use('/api/bookings', bookingRouter);
app.use('/api/reports', reportRouter);

const PORT = process.env.PORT || 3000;

if (!process.env.VERCEL) {
    app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
}

export default app;
