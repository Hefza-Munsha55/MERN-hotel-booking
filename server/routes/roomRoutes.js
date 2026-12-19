import express from 'express';
import upload from '../middleware/uploadMiddleware.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';
import {
    createRoom,
    deleteRoom,
    getOwnerRooms,
    getRoomBookingImpact,
    getRoomById,
    getRooms,
    toggleRoomAvailability,
    updateRoom,
} from '../controllers/roomController.js';

const roomRouter = express.Router();

roomRouter.post('/', protect, requireRole('hotelOwner', 'admin'), upload.array('images', 4), createRoom);
roomRouter.get('/', getRooms);
roomRouter.get('/owner', protect, requireRole('hotelOwner', 'admin'), getOwnerRooms);
roomRouter.get('/:roomId', getRoomById);
roomRouter.post('/toggle-availability', protect, requireRole('hotelOwner', 'admin'), toggleRoomAvailability);

roomRouter.put('/:roomId', protect, requireRole('hotelOwner', 'admin'), upload.array('images', 4), updateRoom);
roomRouter.get('/:roomId/booking-impact', protect, requireRole('hotelOwner', 'admin'), getRoomBookingImpact);
roomRouter.delete('/:roomId', protect, requireRole('hotelOwner', 'admin'), deleteRoom);

export default roomRouter;
