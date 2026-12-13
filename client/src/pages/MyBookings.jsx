import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useClerk } from '@clerk/clerk-react'
import {
    CalendarDays, CheckCircle2, CreditCard, MapPin, Moon,
    Printer, QrCode, RefreshCw, Sparkles, Ticket, Trash2, Users, X, BedDouble
} from 'lucide-react'
import Title from '../components/Title'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const dateLocales = {
    en: 'en-US',
    th: 'th-TH',
    zh: 'zh-CN',
    ja: 'ja-JP',
}

const MyBookings = () => {
    const [ searchParams ] = useSearchParams()
    const highlightedBookingId = searchParams.get('booked') || ''
    const { openSignIn } = useClerk()

    const { axios, getToken, user, guestId, isLoaded, currency, language, navigate } = useAppContext()

    const [ bookings, setBookings ] = useState([])
    const [ loading, setLoading ] = useState(true)
    const [ activeTab, setActiveTab ] = useState('all')
    const [ cancellingBookingId, setCancellingBookingId ] = useState(null)
    const [ cancelTarget, setCancelTarget ] = useState(null)
    const [ passBooking, setPassBooking ] = useState(null)

    const dateLocale = dateLocales[ language ] || 'en-US'

    const formatBookingDate = (date) => {
        if (!date) return '-'
        return new Intl.DateTimeFormat(dateLocale, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        }).format(new Date(date))
    }

    const getNights = (checkInDate, checkOutDate) => {
        if (!checkInDate || !checkOutDate) return 1
        return Math.max(1, Math.ceil(
            (new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24)
        ))
    }

    const fetchUserBookings = useCallback(async () => {
        try {
            setLoading(true)
            const headers = { 'x-guest-id': guestId }

            if (user) {
                const token = await getToken()
                if (token) {
                    headers.Authorization = `Bearer ${ token }`
                }
            }

            const { data } = await axios.get('/api/bookings/user', {
                headers,
                params: { guestId },
            })

            if (data.success) {
                setBookings(data.bookings || [])
            } else {
                toast.error(data.message || 'Failed to load bookings')
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setLoading(false)
        }
    }, [ user, guestId, getToken, axios ])

    useEffect(() => {
        if (!isLoaded) return
        fetchUserBookings()
    }, [ isLoaded, fetchUserBookings ])

    const handlePayment = async (bookingId) => {
        try {
            const headers = { 'x-guest-id': guestId }
            if (user) {
                const token = await getToken()
                if (token) {
                    headers.Authorization = `Bearer ${ token }`
                }
            }

            const { data } = await axios.post(
                '/api/bookings/stripe-payment',
                { bookingId, guestId },
                { headers }
            )

            if (data.success && data.url) {
                window.location.href = data.url
            } else {
                toast.error(data.message || 'Unable to start payment')
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    const handleCancelBooking = async (bookingId) => {
        try {
            setCancellingBookingId(bookingId)
            const headers = { 'x-guest-id': guestId }
            if (user) {
                const token = await getToken()
                if (token) {
                    headers.Authorization = `Bearer ${ token }`
                }
            }

            const { data } = await axios.delete(`/api/bookings/${ bookingId }`, {
                headers,
                params: { guestId },
            })

            if (data.success) {
                toast.success('Booking cancelled successfully')
                setCancelTarget(null)
                await fetchUserBookings()
            } else {
                toast.error(data.message || 'Failed to cancel booking')
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setCancellingBookingId(null)
        }
    }

    const stats = useMemo(() => {
        const active = bookings.filter((b) => b.status !== 'cancelled')
        const paid = active.filter((b) => b.isPaid)
        const totalValue = active.reduce((sum, b) => sum + Number(b.totalPrice || 0), 0)
        return {
            total: bookings.length,
            active: active.length,
            paid: paid.length,
            cancelled: bookings.length - active.length,
            totalValue,
        }
    }, [ bookings ])

    const filteredBookings = useMemo(() => {
        if (activeTab === 'active') return bookings.filter((b) => b.status !== 'cancelled')
        if (activeTab === 'paid') return bookings.filter((b) => b.isPaid && b.status !== 'cancelled')
        if (activeTab === 'cancelled') return bookings.filter((b) => b.status === 'cancelled')
        return bookings
    }, [ bookings, activeTab ])

    if (!isLoaded) {
        return (
            <div className = 'flex min-h-screen items-center justify-center bg-[#F3F7F6]'>
                <RefreshCw size = { 28 } className = 'animate-spin text-[#0F766E]' />
            </div>
        )
    }

    return (
        <div className = 'min-h-screen bg-[#F3F7F6] px-4 py-28 md:px-16 md:pt-32 md:pb-35 lg:px-24 xl:px-32'>
            <div className = 'mx-auto max-w-6xl'>
                <div className = 'flex flex-wrap items-end justify-between gap-4'>
                    <Title
                        title = 'My Bookings'
                        subTitle = 'Manage your reservations, view digital stay passes, or settle payments.'
                        align = 'left'
                        font = 'font-mali text-[#0F172A]'
                    />

                    <button
                        type = 'button'
                        onClick = { () => navigate('/rooms') }
                        className = 'inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0F766E] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#115E59]'
                    >
                        <BedDouble size = { 16 } />
                        Book Another Room
                    </button>
                </div>

                { !user && (
                    <div className = 'mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4E2DF] bg-white px-5 py-3.5 text-xs text-[#475569] shadow-xs'>
                        <span>Showing reservations booked on this device without login.</span>
                        <button
                            type = 'button'
                            onClick = { () => openSignIn() }
                            className = 'cursor-pointer font-semibold text-[#0F766E] underline underline-offset-2 hover:text-[#115E59]'
                        >
                            Sign in to sync account
                        </button>
                    </div>
                )}

                {/* New Booking Banner */}
                { highlightedBookingId && (
                    <div className = 'mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#BDE2C6] bg-[#E4F3E8] px-5 py-4 text-sm text-[#1E6B3B]'>
                        <div className = 'flex items-center gap-2.5 font-semibold'>
                            <CheckCircle2 size = { 20 } />
                            <span>Your reservation is confirmed and listed below!</span>
                        </div>
                        <span className = 'text-xs font-medium'>Ref: #{ highlightedBookingId.slice(-8).toUpperCase() }</span>
                    </div>
                )}

                {/* KPI Summary Cards */}
                <div className = 'mt-8 grid grid-cols-2 gap-4 md:grid-cols-4'>
                    <div className = 'rounded-2xl border border-[#D4E2DF] bg-white p-4 shadow-sm'>
                        <p className = 'text-xs text-[#64748B]'>Total Bookings</p>
                        <p className = 'mt-1 font-mali text-2xl font-semibold text-[#0F172A]'>{ stats.total }</p>
                    </div>
                    <div className = 'rounded-2xl border border-[#D4E2DF] bg-white p-4 shadow-sm'>
                        <p className = 'text-xs text-[#64748B]'>Active Stays</p>
                        <p className = 'mt-1 font-mali text-2xl font-semibold text-[#15803D]'>{ stats.active }</p>
                    </div>
                    <div className = 'rounded-2xl border border-[#D4E2DF] bg-white p-4 shadow-sm'>
                        <p className = 'text-xs text-[#64748B]'>Paid Reservations</p>
                        <p className = 'mt-1 font-mali text-2xl font-semibold text-[#0F766E]'>{ stats.paid }</p>
                    </div>
                    <div className = 'rounded-2xl border border-[#D4E2DF] bg-white p-4 shadow-sm'>
                        <p className = 'text-xs text-[#64748B]'>Active Stay Value</p>
                        <p className = 'mt-1 font-mali text-2xl font-semibold text-[#0F172A]'>
                            { currency } { stats.totalValue.toLocaleString() }
                        </p>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className = 'mt-6 flex flex-wrap gap-2'>
                    {[
                        { key: 'all', label: `All (${ stats.total })` },
                        { key: 'active', label: `Active (${ stats.active })` },
                        { key: 'paid', label: `Paid (${ stats.paid })` },
                        { key: 'cancelled', label: `Cancelled (${ stats.cancelled })` },
                    ].map((tab) => (
                        <button
                            key = { tab.key }
                            type = 'button'
                            onClick = { () => setActiveTab(tab.key) }
                            className = {`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                                activeTab === tab.key
                                    ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                    : 'border-[#D4E2DF] bg-white text-[#0F172A] hover:border-[#0F766E]'
                            }`}
                        >
                            { tab.label }
                        </button>
                    ))}
                </div>

                {/* Bookings List */}
                <div className = 'mt-6 space-y-5'>
                    { loading ? (
                        <div className = 'flex min-h-48 items-center justify-center rounded-2xl border border-[#D4E2DF] bg-white'>
                            <RefreshCw size = { 24 } className = 'animate-spin text-[#0F766E]' />
                        </div>
                    ) : filteredBookings.length === 0 ? (
                        <div className = 'flex flex-col items-center justify-center rounded-3xl border border-[#D4E2DF] bg-white px-6 py-16 text-center'>
                            <Sparkles size = { 34 } className = 'text-[#0F766E]' />
                            <h3 className = 'mt-3 font-mali text-xl text-[#0F172A]'>No bookings in this view</h3>
                            <p className = 'mt-1 max-w-sm text-sm text-[#475569]'>
                                Explore our Old City rooms and reserve your Chiang Mai stay in just a few clicks.
                            </p>
                            <button
                                type = 'button'
                                onClick = { () => navigate('/rooms') }
                                className = 'mt-5 cursor-pointer rounded-full bg-[#0F766E] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#115E59]'
                            >
                                Explore Rooms
                            </button>
                        </div>
                    ) : (
                        filteredBookings.map((booking) => {
                            const isCancelled = booking.status === 'cancelled'
                            const isHighlighted = highlightedBookingId === booking._id
                            const roomTitle = booking.room?.roomType || booking.roomName || 'Room Unavailable'
                            const hotelTitle = booking.hotel?.name || booking.hotelName || 'Bupatara Chiangmai'
                            const hotelAddress = booking.hotel?.address || 'Chiang Mai Old City'
                            const roomImg = booking.room?.images?.[0] || assets.regImage
                            const nights = getNights(booking.checkInDate, booking.checkOutDate)

                            return (
                                <article
                                    key = { booking._id }
                                    className = {`overflow-hidden rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md md:p-6 ${
                                        isHighlighted
                                            ? 'border-[#15803D] ring-2 ring-[#15803D]/20'
                                            : 'border-[#D4E2DF]'
                                    } ${ isCancelled ? 'opacity-75' : '' }`}
                                >
                                    <div className = 'grid grid-cols-1 gap-6 md:grid-cols-[1.5fr_1fr_0.9fr] md:items-center'>
                                        {/* Room Info */}
                                        <div className = 'flex flex-col gap-4 sm:flex-row sm:items-center'>
                                            <img
                                                src = { roomImg }
                                                alt = { roomTitle }
                                                className = 'h-36 w-full shrink-0 rounded-xl border border-[#D4E2DF] bg-[#E8F0EE] object-cover sm:w-44'
                                            />

                                            <div className = 'min-w-0 space-y-1.5'>
                                                <div className = 'flex flex-wrap items-center gap-2'>
                                                    <span className = 'rounded-md bg-[#E8F0EE] px-2 py-0.5 text-[11px] font-semibold text-[#475569]'>
                                                        #{ String(booking._id).slice(-8).toUpperCase() }
                                                    </span>
                                                    <span className = {`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                                        isCancelled
                                                            ? 'bg-[#FDE8E7] text-[#BD3F3C]'
                                                            : 'bg-[#E4F3E8] text-[#15803D]'
                                                    }`}>
                                                        { isCancelled ? 'Cancelled' : 'Confirmed' }
                                                    </span>
                                                </div>

                                                <h3 className = 'font-mali text-xl font-semibold text-[#0F172A]'>
                                                    { roomTitle }
                                                </h3>

                                                <p className = 'flex items-center gap-1.5 text-xs text-[#64748B]'>
                                                    <MapPin size = { 13 } className = 'shrink-0 text-[#0F766E]' />
                                                    <span className = 'truncate'>{ hotelTitle } · { hotelAddress }</span>
                                                </p>

                                                <div className = 'flex flex-wrap items-center gap-3 text-xs text-[#475569]'>
                                                    <span className = 'inline-flex items-center gap-1'>
                                                        <Users size = { 13 } />
                                                        { booking.guests } Guests ({ booking.adults ?? booking.guests }A, { booking.children ?? 0 }C)
                                                    </span>
                                                    <span className = 'inline-flex items-center gap-1'>
                                                        <Moon size = { 13 } />
                                                        { nights } { nights === 1 ? 'Night' : 'Nights' }
                                                    </span>
                                                </div>

                                                <p className = 'pt-1 font-mali text-lg font-semibold text-[#0F766E]'>
                                                    { currency } { Number(booking.totalPrice || 0).toLocaleString() }
                                                    <span className = 'ml-2 text-xs font-normal text-[#64748B]'>
                                                        ({ booking.paymentMethod || 'Pay At Hotel' })
                                                    </span>
                                                </p>
                                            </div>
                                        </div>

                                        {/* Dates */}
                                        <div className = 'flex items-center gap-6 rounded-xl border border-[#D4E2DF] bg-[#F3F7F6] p-4'>
                                            <div>
                                                <p className = 'flex items-center gap-1 text-[11px] uppercase tracking-wider text-[#64748B]'>
                                                    <CalendarDays size = { 12 } /> Check-in
                                                </p>
                                                <p className = 'mt-1 text-sm font-semibold text-[#0F172A]'>
                                                    { formatBookingDate(booking.checkInDate) }
                                                </p>
                                                <p className = 'text-[11px] text-[#64748B]'>From 2:00 PM</p>
                                            </div>

                                            <div className = 'h-8 w-px bg-[#D4E2DF]' />

                                            <div>
                                                <p className = 'flex items-center gap-1 text-[11px] uppercase tracking-wider text-[#64748B]'>
                                                    <CalendarDays size = { 12 } /> Check-out
                                                </p>
                                                <p className = 'mt-1 text-sm font-semibold text-[#0F172A]'>
                                                    { formatBookingDate(booking.checkOutDate) }
                                                </p>
                                                <p className = 'text-[11px] text-[#64748B]'>Until 12:00 PM</p>
                                            </div>
                                        </div>

                                        {/* Payment & Actions */}
                                        <div className = 'flex flex-col items-start gap-2.5 md:items-end'>
                                            <div className = {`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                                                booking.isPaid
                                                    ? 'bg-[#E4F3E8] text-[#15803D]'
                                                    : 'bg-[#FEF3C7] text-[#B45309]'
                                            }`}>
                                                <span className = {`h-2 w-2 rounded-full ${ booking.isPaid ? 'bg-[#16A34A]' : 'bg-[#D97706]' }`} />
                                                { booking.isPaid ? (booking.isRefunded ? 'Paid (Refunded)' : 'Paid') : 'Unpaid' }
                                            </div>

                                            <div className = 'mt-1 flex flex-wrap gap-2 md:justify-end'>
                                                <button
                                                    type = 'button'
                                                    onClick = { () => setPassBooking(booking) }
                                                    className = 'inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition hover:border-[#0F766E] hover:text-[#0F766E]'
                                                >
                                                    <Ticket size = { 13 } />
                                                    Stay Pass
                                                </button>

                                                { !isCancelled && !booking.isPaid && (
                                                    <>
                                                        <button
                                                            type = 'button'
                                                            onClick = { () => handlePayment(booking._id) }
                                                            className = 'inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#115E59]'
                                                        >
                                                            <CreditCard size = { 13 } />
                                                            Pay Now
                                                        </button>

                                                        <button
                                                            type = 'button'
                                                            onClick = { () => setCancelTarget(booking) }
                                                            className = 'inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F2C5C1] bg-[#FFF0EF] px-4 py-2 text-xs font-semibold text-[#D65C55] transition hover:bg-[#FCE0DD]'
                                                        >
                                                            <Trash2 size = { 13 } />
                                                            Cancel
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    { booking.specialRequests && (
                                        <p className = 'mt-4 border-t border-[#E2ECE9] pt-3 text-xs text-[#475569]'>
                                            <span className = 'font-semibold text-[#0F172A]'>Special Request: </span>
                                            { booking.specialRequests }
                                        </p>
                                    )}
                                </article>
                            )
                        })
                    )}
                </div>
            </div>

            {/* Cancel Confirmation Modal */}
            { cancelTarget && (
                <div
                    onClick = { (e) => e.target === e.currentTarget && setCancelTarget(null) }
                    className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4'
                >
                    <div className = 'w-full max-w-md rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-2xl'>
                        <h3 className = 'font-mali text-xl font-semibold text-[#0F172A]'>Cancel This Reservation?</h3>
                        <p className = 'mt-2 text-sm text-[#475569]'>
                            Are you sure you want to cancel your stay in <span className = 'font-semibold text-[#0F172A]'>{ cancelTarget.room?.roomType || cancelTarget.roomName }</span> ({ formatBookingDate(cancelTarget.checkInDate) } – { formatBookingDate(cancelTarget.checkOutDate) })?
                        </p>

                        <div className = 'mt-6 flex justify-end gap-3'>
                            <button
                                type = 'button'
                                onClick = { () => setCancelTarget(null) }
                                className = 'rounded-xl border border-[#CBD5E1] bg-white px-5 py-2 text-xs font-semibold text-[#0F172A]'
                            >
                                Keep Booking
                            </button>
                            <button
                                type = 'button'
                                disabled = { cancellingBookingId === cancelTarget._id }
                                onClick = { () => handleCancelBooking(cancelTarget._id) }
                                className = 'rounded-xl bg-[#D65C55] px-5 py-2 text-xs font-semibold text-white hover:bg-[#BC4740] disabled:opacity-50'
                            >
                                { cancellingBookingId === cancelTarget._id ? 'Cancelling...' : 'Yes, Cancel Booking' }
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Digital Stay Pass & Receipt Modal */}
            { passBooking && (
                <div
                    onClick = { (e) => e.target === e.currentTarget && setPassBooking(null) }
                    className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 py-6 backdrop-blur-xs'
                >
                    <div className = 'w-full max-w-lg overflow-hidden rounded-3xl border border-[#CBD5E1] bg-white shadow-2xl'>
                        <div className = 'flex items-center justify-between bg-gradient-to-r from-[#0B2528] to-[#0F766E] px-6 py-5 text-white'>
                            <div>
                                <p className = 'text-[11px] uppercase tracking-[0.2em] text-white/75'>Bupatara Chiangmai</p>
                                <h3 className = 'mt-1 font-mali text-xl font-semibold'>Digital Stay Pass</h3>
                            </div>
                            <button type = 'button' onClick = { () => setPassBooking(null) } className = 'no-print rounded-full bg-white/15 p-2 hover:bg-white/25'>
                                <X size = { 18 } />
                            </button>
                        </div>

                        <div className = 'space-y-4 p-6'>
                            <div className = 'flex items-center justify-between rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F3F7F6] p-4'>
                                <div>
                                    <p className = 'text-xs text-[#64748B]'>Booking Reference</p>
                                    <p className = 'font-mali text-lg font-bold tracking-wider text-[#0F172A]'>
                                        BP-{ String(passBooking._id).slice(-8).toUpperCase() }
                                    </p>
                                    <p className = 'mt-1 text-xs text-[#0F766E]'>
                                        Guest: { passBooking.guestName || user?.fullName || 'Valued Guest' }
                                    </p>
                                </div>
                                <div className = 'flex h-16 w-16 items-center justify-center rounded-xl border border-[#D4E2DF] bg-white text-[#0F172A]'>
                                    <QrCode size = { 42 } />
                                </div>
                            </div>

                            <div className = 'grid grid-cols-2 gap-4 text-sm'>
                                <div>
                                    <p className = 'text-xs text-[#64748B]'>Room</p>
                                    <p className = 'font-semibold text-[#0F172A]'>{ passBooking.room?.roomType || passBooking.roomName }</p>
                                </div>
                                <div>
                                    <p className = 'text-xs text-[#64748B]'>Status</p>
                                    <p className = 'font-semibold capitalize text-[#0F172A]'>
                                        { passBooking.status } · { passBooking.isPaid ? 'Paid' : 'Pay At Hotel' }
                                    </p>
                                </div>
                                <div>
                                    <p className = 'text-xs text-[#64748B]'>Check-in</p>
                                    <p className = 'font-semibold text-[#0F172A]'>{ formatBookingDate(passBooking.checkInDate) } (14:00)</p>
                                </div>
                                <div>
                                    <p className = 'text-xs text-[#64748B]'>Check-out</p>
                                    <p className = 'font-semibold text-[#0F172A]'>{ formatBookingDate(passBooking.checkOutDate) } (12:00)</p>
                                </div>
                            </div>

                            <div className = 'border-t border-[#D4E2DF] pt-4 text-xs text-[#475569]'>
                                <p><strong className = 'text-[#0F172A]'>Address:</strong> { passBooking.hotel?.address || '12/1 Phra Pok Klao Road, Soi 4, Chiang Mai 50200' }</p>
                                <p className = 'mt-1'><strong className = 'text-[#0F172A]'>Front Desk:</strong> { passBooking.hotel?.contact || '+66 53 814 679' }</p>
                            </div>

                            <div className = 'flex items-center justify-between rounded-xl bg-[#E8F0EE] px-4 py-3'>
                                <span className = 'text-sm font-semibold text-[#0F172A]'>Total Stay Amount</span>
                                <span className = 'font-mali text-xl font-bold text-[#0F766E]'>
                                    { currency } { Number(passBooking.totalPrice || 0).toLocaleString() }
                                </span>
                            </div>

                            <div className = 'no-print flex justify-end gap-2 pt-2'>
                                <button
                                    type = 'button'
                                    onClick = { () => window.print() }
                                    className = 'inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#115E59]'
                                >
                                    <Printer size = { 15 } />
                                    Print Pass
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default MyBookings
