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
import { protect, optionalProtect } from '../middleware/authMiddleware.js';

const bookingRouter = express.Router();

bookingRouter.get('/booked-dates/:roomId', getRoomBookedDates);
bookingRouter.post('/check-availability', checkAvailabilityAPI);
bookingRouter.post('/book', optionalProtect, createBooking);
bookingRouter.get('/user', optionalProtect, getUserBookings);
bookingRouter.get('/hotel', protect, getHotelBookings);
bookingRouter.patch('/:bookingId/owner-action', protect, ownerUpdateBooking);

bookingRouter.post('/stripe-payment', optionalProtect, stripePayment);
bookingRouter.delete('/:bookingId', optionalProtect, cancelBooking);

export default bookingRouter;
