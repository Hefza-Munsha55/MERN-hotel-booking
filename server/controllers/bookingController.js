import transporter from '../configs/nodemailer.js';
import Booking from '../models/Booking.js';
import Hotel from '../models/Hotel.js';
import Room from '../models/Room.js';
import stripe from 'stripe';

const hasSmtpConfig = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

const parseDateRange = (checkInDate, checkOutDate) => {
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (
        !checkInDate ||
        !checkOutDate ||
        Number.isNaN(checkIn.getTime()) ||
        Number.isNaN(checkOut.getTime()) ||
        checkOut <= checkIn
    ) {
        return null;
    }

    return { checkIn, checkOut };
};

const checkAvailability = async ({ checkInDate, checkOutDate, room }) => {
    try {
        const range = parseDateRange(checkInDate, checkOutDate);
        if (!range) return false;

        // Allow same-day check-out / check-in turnover and ignore cancelled bookings
        const overlappingBookings = await Booking.find({
            room,
            status: { $ne: 'cancelled' },
            checkInDate: { $lt: range.checkOut },
            checkOutDate: { $gt: range.checkIn },
        }).select('_id').lean();

        return overlappingBookings.length === 0;
    } catch (error) {
        console.error('Check availability error:', error.message);
        return false;
    }
};

const getBangkokParts = (date = new Date()) => {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Bangkok',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(date);

    return Object.fromEntries(
        parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value])
    );
};

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
}[character]));

const formatDate = (value) => {
    if (!value) return '-';

    return new Date(value).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Bangkok',
    });
};

const formatDateTime = (value) => {
    if (!value) return '-';

    return new Date(value).toLocaleString('en-GB', {
        timeZone: 'Asia/Bangkok',
    });
};

const createBookingEmailHtml = ({ booking, guestName, hotelName, roomName, pricePerNight, title, message, footer }) => {
    const currency = process.env.CURRENCY || '฿';
    const totalPrice = Number(booking.totalPrice || 0).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    const nights = Math.max(0, Math.ceil(
        (new Date(booking.checkOutDate) - new Date(booking.checkInDate)) / (1000 * 60 * 60 * 24)
    ));

    const adults = Number(booking.adults ?? booking.guests ?? 1);
    const children = Number(booking.children ?? 0);
    const guests = Number(booking.guests ?? adults + children);

    return `
        <div style="margin: 0; padding: 32px 16px; background-color: #F3F7F6; font-family: Arial, sans-serif; color: #0F172A;">
            <div style="max-width: 600px; margin: 0 auto; padding: 32px; background-color: #FFFFFF; border: 1px solid #D5E2DF; border-radius: 16px;">
                <p style="margin: 0 0 8px; color: #0F766E; font-size: 12px; font-weight: bold; letter-spacing: 2px;">BUPATARA CHIANGMAI</p>

                <h2 style="margin: 0 0 16px; color: #0F172A;">${escapeHtml(title)}</h2>

                <p>Dear ${escapeHtml(guestName)},</p>

                <p>${escapeHtml(message)}</p>

                <h3 style="margin: 28px 0 12px; color: #0F766E;">Booking Details</h3>

                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                    <tr>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF;"><strong>Booking ID</strong></td>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF; text-align: right;">${escapeHtml(booking._id)}</td>
                    </tr>
                    <tr>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF;"><strong>Guest Name</strong></td>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF; text-align: right;">${escapeHtml(guestName)}</td>
                    </tr>
                    <tr>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF;"><strong>Hotel</strong></td>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF; text-align: right;">${escapeHtml(hotelName)}</td>
                    </tr>
                    <tr>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF;"><strong>Room</strong></td>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF; text-align: right;">${escapeHtml(roomName)}</td>
                    </tr>
                    <tr>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF;"><strong>Booking Date</strong></td>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF; text-align: right;">${escapeHtml(formatDateTime(booking.createdAt))}</td>
                    </tr>
                    <tr>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF;"><strong>Check-in</strong></td>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF; text-align: right;">${escapeHtml(formatDate(booking.checkInDate))}</td>
                    </tr>
                    <tr>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF;"><strong>Check-out</strong></td>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF; text-align: right;">${escapeHtml(formatDate(booking.checkOutDate))}</td>
                    </tr>
                    <tr>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF;"><strong>Duration</strong></td>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF; text-align: right;">${nights} ${nights === 1 ? 'night' : 'nights'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF;"><strong>Guests</strong></td>
                        <td style="padding: 9px 0; border-bottom: 1px solid #D5E2DF; text-align: right;">${guests} (Adults: ${adults}, Children: ${children})</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 0; color: #0F766E;"><strong>Booking Total</strong></td>
                        <td style="padding: 12px 0; color: #0F766E; text-align: right;"><strong>${totalPrice} ${escapeHtml(currency)}</strong></td>
                    </tr>
                    <tr>
                        <td style="padding: 0 0 12px; color: #475569;"><strong>Price per night</strong></td>
                        <td style="padding: 0 0 12px; color: #475569; text-align: right;">${Number(pricePerNight || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${escapeHtml(currency)} / night</td>
                    </tr>
                </table>

                <p style="margin: 28px 0 0; font-size: 13px; color: #475569;">${escapeHtml(footer)}</p>

                <p style="margin: 16px 0 0;">Best regards,<br />Bupatara Chiangmai</p>
            </div>
        </div>
    `;
};

const findOwnerHotel = async (req) => {
    const ownerId = req.authUserId || req.user?._id;
    let hotel = await Hotel.findOne({ owner: ownerId });
    if (!hotel && req.user?.role === 'hotelOwner') {
        hotel = await Hotel.findOne();
    }
    return hotel;
};

// Public: Get active booked date ranges for a room so guests can see occupied dates
export const getRoomBookedDates = async (req, res) => {
    try {
        const { roomId } = req.params;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const bookings = await Booking.find({
            room: roomId,
            status: { $ne: 'cancelled' },
            checkOutDate: { $gt: today },
        })
            .select('checkInDate checkOutDate')
            .sort({ checkInDate: 1 })
            .lean();

        return res.json({ success: true, bookedRanges: bookings });
    } catch (error) {
        return res.status(400).json({ success: false, message: error.message });
    }
};

export const checkAvailabilityAPI = async (req, res) => {
    try {
        const { room, checkInDate, checkOutDate } = req.body;
        const range = parseDateRange(checkInDate, checkOutDate);

        if (!range) {
            return res.status(400).json({ success: false, message: 'Check-out date must be after check-in date' });
        }

        const roomData = await Room.findById(room);

        if (!roomData || roomData.isDeleted || !roomData.isAvailable) {
            return res.json({ success: true, isAvailable: false });
        }

        const isAvailable = await checkAvailability({ checkInDate, checkOutDate, room });

        return res.json({ success: true, isAvailable });
    } catch (error) {
        return res.status(400).json({ success: false, message: error.message });
    }
};

const getAllowedUserIds = (req) => {
    const ids = [req.user?._id].filter(Boolean);
    const headerGuestId = String(req.headers['x-guest-id'] || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (headerGuestId && !ids.includes(headerGuestId)) {
        ids.push(headerGuestId.startsWith('guest') ? headerGuestId : `guest_${headerGuestId}`);
    }
    return ids;
};

export const createBooking = async (req, res) => {
    try {
        const {
            room,
            checkInDate,
            checkOutDate,
            guests,
            adults,
            children,
            paymentMethod,
            specialRequests,
            guestName,
            guestEmail,
            guestPhone,
        } = req.body;
        const adultCount = adults === undefined ? Number(guests) : Number(adults);
        const childrenCount = children === undefined ? 0 : Number(children);

        if (!Number.isInteger(adultCount) || adultCount < 1 || !Number.isInteger(childrenCount) || childrenCount < 0) {
            return res.status(400).json({ success: false, message: 'Invalid guest count (at least 1 adult required)' });
        }

        const range = parseDateRange(checkInDate, checkOutDate);
        if (!range) {
            return res.status(400).json({ success: false, message: 'Please provide a valid check-in and check-out date' });
        }

        const roomData = await Room.findById(room).populate('hotel');

        if (!roomData || roomData.isDeleted || !roomData.isAvailable || !roomData.hotel) {
            return res.status(400).json({ success: false, message: 'This room is no longer available for booking' });
        }

        const totalGuests = adultCount + childrenCount;
        if (roomData.maxGuests && totalGuests > roomData.maxGuests) {
            return res.status(400).json({
                success: false,
                message: `This room accommodates up to ${roomData.maxGuests} guests`,
            });
        }

        const isAvailable = await checkAvailability({ checkInDate, checkOutDate, room });

        if (!isAvailable) {
            return res.status(409).json({ success: false, message: 'Room is already booked for the selected dates' });
        }

        const nights = Math.ceil((range.checkOut.getTime() - range.checkIn.getTime()) / (1000 * 60 * 60 * 24));
        const totalPrice = Number(roomData.pricePerNight) * nights;

        const userEmail = req.user?.email && !req.user.email.endsWith('@guest.local') ? req.user.email : '';
        const resolvedGuestName = String(guestName || '').trim() || req.user?.username || userEmail || 'Guest';
        const resolvedGuestEmail = String(guestEmail || '').trim() || userEmail;
        const resolvedGuestPhone = String(guestPhone || '').trim();

        const booking = await Booking.create({
            user: req.user._id,
            room,
            hotel: roomData.hotel._id,
            guestName: resolvedGuestName,
            guestEmail: resolvedGuestEmail,
            guestPhone: resolvedGuestPhone,
            roomName: roomData.roomType || 'Room',
            hotelName: roomData.hotel.name || 'Bupatara Chiangmai',
            guests: totalGuests,
            adults: adultCount,
            children: childrenCount,
            checkInDate: range.checkIn,
            checkOutDate: range.checkOut,
            totalPrice,
            status: 'confirmed',
            paymentMethod: paymentMethod || 'Pay At Hotel',
            specialRequests: String(specialRequests || '').trim(),
        });

        // Only attempt email when SMTP credentials exist; never block booking response
        if (hasSmtpConfig() && resolvedGuestEmail) {
            const mailOptions = {
                from: process.env.SENDER_EMAIL,
                to: resolvedGuestEmail,
                subject: 'Hotel Booking Confirmation - Bupatara Chiangmai',
                html: createBookingEmailHtml({
                    booking,
                    guestName: resolvedGuestName,
                    hotelName: roomData.hotel.name,
                    roomName: roomData.roomType || 'Room',
                    pricePerNight: roomData.pricePerNight,
                    title: 'Thank You for Your Booking!',
                    message: 'Thank you for your booking. Your reservation has been confirmed. We look forward to welcoming you!',
                    footer: 'This email confirms that your booking has been successfully created.',
                }),
            };

            transporter.sendMail(mailOptions).catch((mailError) => {
                console.error('Booking confirmation email failed:', mailError.message);
            });
        }

        const populatedBooking = await Booking.findById(booking._id).populate('room hotel');

        return res.json({
            success: true,
            message: 'Booking created successfully',
            bookingId: booking._id,
            guestId: req.isGuest ? req.guestId : undefined,
            booking: populatedBooking,
        });
    } catch (error) {
        console.error('Create booking error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to create booking' });
    }
};

export const getUserBookings = async (req, res) => {
    try {
        const allowedUserIds = getAllowedUserIds(req);
        const bookings = await Booking.find({ user: { $in: allowedUserIds } })
            .populate('room hotel')
            .sort({ createdAt: -1 });

        return res.json({ success: true, bookings });
    } catch (error) {
        console.error('Get user bookings error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to fetch bookings' });
    }
};

export const getHotelBookings = async (req, res) => {
    try {
        const hotel = await findOwnerHotel(req);

        if (!hotel) {
            return res.status(404).json({ success: false, message: 'No hotel is registered to this owner account' });
        }

        const bookings = await Booking.find({ hotel: hotel._id })
            .populate('room hotel user')
            .sort({ createdAt: -1 })
            .lean();

        const activeBookings = bookings.filter((booking) => booking.status !== 'cancelled');
        const paidBookings = activeBookings.filter((booking) => booking.isPaid === true);
        const totalRevenue = paidBookings.reduce((total, booking) => total + Number(booking.totalPrice || 0), 0);

        const now = new Date();
        const nowParts = getBangkokParts(now);
        const currentYear = Number(nowParts.year);
        const selectedYearInput = Number.parseInt(req.query.year, 10);
        const selectedMonthInput = Number.parseInt(req.query.month, 10);

        const selectedYear = Number.isInteger(selectedYearInput) && selectedYearInput >= 2000 && selectedYearInput <= currentYear + 1
            ? selectedYearInput
            : currentYear;

        const selectedMonth = Number.isInteger(selectedMonthInput) && selectedMonthInput >= 1 && selectedMonthInput <= 12
            ? selectedMonthInput
            : Number(nowParts.month);

        const monthlyRevenue = Array.from({ length: 12 }, (_, index) => ({
            month: new Date(Date.UTC(selectedYear, index, 1)).toLocaleDateString('en-US', {
                month: 'short',
                timeZone: 'UTC',
            }),
            revenue: 0,
        }));

        const dayCount = new Date(Date.UTC(selectedYear, selectedMonth, 0)).getUTCDate();
        const dailyRevenue = Array.from({ length: dayCount }, (_, index) => ({
            day: index + 1,
            revenue: 0,
        }));

        const yearMap = new Map();

        paidBookings.forEach((booking) => {
            if (!booking.createdAt) return;

            const parts = getBangkokParts(booking.createdAt);
            const year = Number(parts.year);
            const month = Number(parts.month);
            const day = Number(parts.day);
            const amount = Number(booking.totalPrice || 0);

            yearMap.set(year, (yearMap.get(year) || 0) + amount);

            if (year === selectedYear) monthlyRevenue[month - 1].revenue += amount;
            if (year === selectedYear && month === selectedMonth) dailyRevenue[day - 1].revenue += amount;
        });

        yearMap.set(currentYear, yearMap.get(currentYear) || 0);

        const yearlyRevenue = Array.from(yearMap.entries())
            .sort(([a], [b]) => a - b)
            .map(([year, revenue]) => ({ year, revenue }));

        const availableYears = [...new Set([
            currentYear,
            selectedYear,
            ...yearlyRevenue.map((item) => item.year),
        ])].sort((a, b) => b - a);

        return res.json({
            success: true,
            dashboardData: {
                totalBookings: bookings.length,
                activeBookingsCount: activeBookings.length,
                paidBookingsCount: paidBookings.length,
                unpaidBookingsCount: activeBookings.length - paidBookings.length,
                totalRevenue,
                bookings: bookings.slice(0, 30),
                monthlyRevenue,
                dailyRevenue,
                yearlyRevenue,
                availableYears,
                currentYear,
                selectedYear,
                selectedMonth,
            },
        });
    } catch (error) {
        console.error('Get hotel bookings error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to fetch bookings' });
    }
};

// Owner action: mark booking paid or update status
export const ownerUpdateBooking = async (req, res) => {
    try {
        const hotel = await findOwnerHotel(req);
        if (!hotel) {
            return res.status(403).json({ success: false, message: 'Hotel owner not found' });
        }

        const { bookingId } = req.params;
        const { isPaid, status } = req.body;

        const booking = await Booking.findOne({ _id: bookingId, hotel: hotel._id });
        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }

        if (typeof isPaid === 'boolean') booking.isPaid = isPaid;
        if (['pending', 'confirmed', 'cancelled'].includes(status)) booking.status = status;

        await booking.save();

        return res.json({ success: true, message: 'Booking updated successfully', booking });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update booking' });
    }
};

export const cancelBooking = async (req, res) => {
    try {
        const bookingId = req.body?.bookingId || req.params?.bookingId;

        if (!bookingId) {
            return res.status(400).json({ success: false, message: 'Booking ID is required' });
        }

        const allowedUserIds = getAllowedUserIds(req);
        const booking = await Booking.findOne({
            _id: bookingId,
            user: { $in: allowedUserIds },
        }).populate('room hotel');

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }

        if (booking.status === 'cancelled') {
            return res.json({ success: true, message: 'Booking is already cancelled', booking });
        }

        const roomData = booking.room;
        const hotelData = booking.hotel || roomData?.hotel;
        const recipientEmail = booking.guestEmail || (req.user?.email && !req.user.email.endsWith('@guest.local') ? req.user.email : '');

        if (hasSmtpConfig() && recipientEmail) {
            transporter.sendMail({
                from: process.env.SENDER_EMAIL,
                to: recipientEmail,
                subject: 'Booking Cancellation Confirmation',
                html: createBookingEmailHtml({
                    booking,
                    guestName: booking.guestName || req.user?.username || 'Guest',
                    hotelName: hotelData?.name || booking.hotelName || 'Bupatara Chiangmai',
                    roomName: roomData?.roomType || booking.roomName || 'Room',
                    pricePerNight: roomData?.pricePerNight || 0,
                    title: 'Booking Cancellation Confirmation',
                    message: 'Your booking cancellation has been processed successfully. The following booking has been cancelled.',
                    footer: 'If you did not request this action, please contact the hotel.',
                }),
            }).catch((mailError) => {
                console.error('Booking cancellation email failed:', mailError.message);
            });
        }

        booking.status = 'cancelled';
        if (booking.isPaid) {
            booking.isRefunded = true;
        }
        await booking.save();

        return res.json({ success: true, message: 'Booking cancelled successfully', booking });
    } catch (error) {
        console.error('Cancel booking error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to cancel booking' });
    }
};

export const stripePayment = async (req, res) => {
    try {
        if (!process.env.STRIPE_SECRET_KEY) {
            return res.status(400).json({
                success: false,
                message: 'Online card payments (Stripe) are not configured on the server yet. Please pay at the hotel or configure STRIPE_SECRET_KEY.',
            });
        }

        const { bookingId } = req.body;
        const allowedUserIds = getAllowedUserIds(req);

        const booking = await Booking.findOne({
            _id: bookingId,
            user: { $in: allowedUserIds },
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found for this account',
            });
        }

        if (booking.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Cannot pay for a cancelled booking',
            });
        }

        if (booking.isPaid) {
            return res.status(400).json({
                success: false,
                message: 'This booking has already been paid',
            });
        }

        const roomData = await Room.findById(booking.room).populate('hotel');

        if (!roomData?.hotel) {
            return res.status(404).json({
                success: false,
                message: 'The room details for this booking are no longer available',
            });
        }

        const roomImages = Array.isArray(roomData.images)
            ? roomData.images
                .filter((image) => typeof image === 'string' && /^https?:\/\//i.test(image))
                .slice(0, 8)
            : [];

        const { origin } = req.headers;
        const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);

        const line_items = [{
            price_data: {
                currency: 'thb',
                product_data: {
                    name: `${roomData.hotel.name} - ${roomData.roomType}`,
                    ...(roomImages.length > 0 ? { images: roomImages } : {}),
                },
                unit_amount: Math.round(Number(booking.totalPrice) * 100),
            },
            quantity: 1,
        }];

        const session = await stripeInstance.checkout.sessions.create({
            line_items,
            mode: 'payment',
            locale: 'en',
            branding_settings: {
                display_name: roomData.hotel.name || 'Bupatara Chiangmai',
                background_color: '#F3F7F6',
                button_color: '#0F766E',
                border_style: 'rounded',
                font_family: 'zen_maru_gothic',
            },
            success_url: `${origin}/loader/my-bookings`,
            cancel_url: `${origin}/my-bookings`,
            metadata: {
                bookingId: String(booking._id),
            },
        });

        return res.json({
            success: true,
            url: session.url,
        });
    } catch (error) {
        console.error('Stripe payment error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Payment could not be started',
        });
    }
};
