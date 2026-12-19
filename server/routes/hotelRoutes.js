import express from 'express';
import { protect, requireRole } from '../middleware/authMiddleware.js';
import { getOwnerHotel, registerHotel } from '../controllers/hotelController.js';

const hotelRouter = express.Router();

hotelRouter.post('/', protect, registerHotel);
hotelRouter.get('/owner', protect, requireRole('hotelOwner', 'admin'), getOwnerHotel);

export default hotelRouter;
