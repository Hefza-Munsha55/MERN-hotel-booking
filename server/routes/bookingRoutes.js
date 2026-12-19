import express from 'express';
import {
    checkAvailabilityAPI,
    createBooking,
    cancelBooking,
    getHotelBookings,
    getRoomBookedDates,
    getUserBookings,
    ownerUpdateBooking,
    stripePayment,
} from '../controllers/bookingController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const bookingRouter = express.Router();

bookingRouter.get('/booked-dates/:roomId', getRoomBookedDates);
bookingRouter.post('/check-availability', checkAvailabilityAPI);
bookingRouter.post('/book', protect, createBooking);
bookingRouter.get('/user', protect, getUserBookings);
bookingRouter.get('/hotel', protect, requireRole('hotelOwner', 'admin'), getHotelBookings);
bookingRouter.patch('/:bookingId/owner-action', protect, requireRole('hotelOwner', 'admin'), ownerUpdateBooking);

bookingRouter.post('/stripe-payment', protect, stripePayment);
bookingRouter.delete('/:bookingId', protect, cancelBooking);

export default bookingRouter;
