import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getOwnerHotel, registerHotel } from '../controllers/hotelController.js';

const hotelRouter = express.Router();

hotelRouter.post('/', protect, registerHotel);
hotelRouter.get('/owner', protect, getOwnerHotel);

export default hotelRouter;
