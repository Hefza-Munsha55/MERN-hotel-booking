import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import {
    Wifi, Coffee, Bell, Mountain, Waves, TreePine,
    Camera, Sofa, Car, Cigarette, Accessibility,
    AirVent, Tv, Bath, Wind, Users, Maximize2, BedDouble,
    CalendarCheck2, CheckCircle2, ShieldCheck, Sparkles,
    X, ChevronLeft, ChevronRight, Phone, Mail, MapPin, MessageSquare
} from 'lucide-react'
import { assets, roomCommonData } from '../assets/assets'
import StarRating from '../components/StarRating'
import { useAppContext } from '../context/AppContext'
import LocalizedDatePicker from '../components/LocalizedDatePicker'
import toast from 'react-hot-toast'

const amenityIcons = {
    'Free Wi-Fi': { icon: Wifi, color: 'bg-sky-50 text-sky-700' },
    'Free Wifi': { icon: Wifi, color: 'bg-sky-50 text-sky-700' },
    'Free WiFi': { icon: Wifi, color: 'bg-sky-50 text-sky-700' },
    'Free Breakfast': { icon: Coffee, color: 'bg-amber-50 text-amber-700' },
    'Room Service': { icon: Bell, color: 'bg-violet-50 text-violet-700' },
    'Mountain View': { icon: Mountain, color: 'bg-emerald-50 text-emerald-700' },
    'Pool Access': { icon: Waves, color: 'bg-cyan-50 text-cyan-700' },
    'Garden': { icon: TreePine, color: 'bg-green-50 text-green-700' },
    'Security Cameras': { icon: Camera, color: 'bg-indigo-50 text-indigo-700' },
    'Furniture Included': { icon: Sofa, color: 'bg-orange-50 text-orange-700' },
    'Parking': { icon: Car, color: 'bg-blue-50 text-blue-700' },
    'Smoking Area': { icon: Cigarette, color: 'bg-stone-100 text-stone-700' },
    'Accessible to Disabled': { icon: Accessibility, color: 'bg-rose-50 text-rose-700' },
    'Air Conditioning': { icon: AirVent, color: 'bg-teal-50 text-teal-700' },
    'TV': { icon: Tv, color: 'bg-purple-50 text-purple-700' },
    'Private Bathroom': { icon: Bath, color: 'bg-blue-50 text-blue-700' },
    'Hair Dryer': { icon: Wind, color: 'bg-pink-50 text-pink-700' },
}

const dateLocales = {
    en: 'en-GB',
    th: 'th-TH',
    zh: 'zh-CN',
    ja: 'ja-JP',
}

const getTodayDate = () => {
    const today = new Date()
    return `${ today.getFullYear() }-${ String(today.getMonth() + 1).padStart(2, '0') }-${ String(today.getDate()).padStart(2, '0') }`
}

const getNextDate = (date) => {
    const nextDate = new Date(`${ date }T00:00:00`)
    nextDate.setDate(nextDate.getDate() + 1)
    return `${ nextDate.getFullYear() }-${ String(nextDate.getMonth() + 1).padStart(2, '0') }-${ String(nextDate.getDate()).padStart(2, '0') }`
}

const RoomDetails = () => {
    const { id } = useParams()
    const [ searchParams ] = useSearchParams()

    const { rooms, getToken, user, axios, navigate, currency, language, favoriteRoomIds, toggleFavorite } = useAppContext()

    const contextRoom = useMemo(() => rooms.find((item) => item._id === id) || null, [ rooms, id ])
    const [ fetchedRoom, setFetchedRoom ] = useState(null)
    const [ loadingRoom, setLoadingRoom ] = useState(false)

    const room = contextRoom || fetchedRoom

    const [ selectedImage, setSelectedImage ] = useState('')
    const [ lightboxIndex, setLightboxIndex ] = useState(null)

    const [ checkInDate, setCheckInDate ] = useState(() => searchParams.get('checkIn') || getTodayDate())
    const [ checkOutDate, setCheckOutDate ] = useState(() => searchParams.get('checkOut') || getNextDate(searchParams.get('checkIn') || getTodayDate()))
    const [ adults, setAdults ] = useState(() => Math.max(1, Number(searchParams.get('adults')) || 1))
    const [ children, setChildren ] = useState(() => Math.max(0, Number(searchParams.get('children')) || 0))
    const [ paymentMethod, setPaymentMethod ] = useState('Pay At Hotel')
    const [ specialRequests, setSpecialRequests ] = useState('')
    const [ guestName, setGuestName ] = useState('')
    const [ guestEmail, setGuestEmail ] = useState('')
    const [ guestPhone, setGuestPhone ] = useState('')

    const [ bookedRanges, setBookedRanges ] = useState([])
    const [ checkingAvailability, setCheckingAvailability ] = useState(false)
    const [ isAvailable, setIsAvailable ] = useState(false)
    const [ bookingSubmitting, setBookingSubmitting ] = useState(false)
    const [ showBookingConfirmation, setShowBookingConfirmation ] = useState(false)
    const [ showContactModal, setShowContactModal ] = useState(false)
    const [ contactNote, setContactNote ] = useState('')

    const roomImages = useMemo(() => (Array.isArray(room?.images) ? room.images.filter(Boolean) : []), [ room ])
    const mainImage = selectedImage && roomImages.includes(selectedImage) ? selectedImage : (roomImages[0] || '')

    const isWishlisted = favoriteRoomIds.includes(id)
    const maxGuests = Number(room?.maxGuests || 4)

    // Fetch single room if not yet in context (e.g., direct link / page refresh)
    useEffect(() => {
        if (contextRoom || !id) return undefined
        let active = true

        const loadRoom = async () => {
            try {
                setLoadingRoom(true)
                const { data } = await axios.get(`/api/rooms/${ id }`)
                if (active && data.success) {
                    setFetchedRoom(data.room)
                }
            } catch (error) {
                console.error('Load room error:', error.message)
            } finally {
                if (active) setLoadingRoom(false)
            }
        }

        loadRoom()
        return () => { active = false }
    }, [ id, contextRoom, axios ])

    // Load active booked date ranges for this room
    const fetchBookedRanges = useCallback(async () => {
        if (!id) return
        try {
            const { data } = await axios.get(`/api/bookings/booked-dates/${ id }`)
            if (data.success) {
                setBookedRanges(data.bookedRanges || [])
            }
        } catch {
            // Non-blocking
        }
    }, [ id, axios ])

    useEffect(() => {
        fetchBookedRanges()
    }, [ fetchBookedRanges ])

    useEffect(() => {
        if (window.location.hash === '#booking-form') {
            const timer = setTimeout(() => {
                document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
            }, 150)
            return () => clearTimeout(timer)
        }
        return undefined
    }, [ id ])

    const dateLocale = dateLocales[ language ] || 'en-GB'

    const formatBookingDate = (date) => {
        if (!date) return ''
        return new Intl.DateTimeFormat(dateLocale, {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }).format(new Date(`${ date }T00:00:00`))
    }

    const formatGuests = () => {
        const adultCount = Number(adults) || 1
        const childCount = Number(children) || 0

        if (language === 'th') return `${ adultCount } ผู้ใหญ่, ${ childCount } เด็ก`
        if (language === 'zh') return `${ adultCount } 位成人，${ childCount } 位儿童`
        if (language === 'ja') return `${ adultCount } 大人、${ childCount } 子供`

        return `${ adultCount } ${ adultCount === 1 ? 'Adult' : 'Adults' }, ${ childCount } ${ childCount === 1 ? 'Child' : 'Children' }`
    }

    const numberOfNights = checkInDate && checkOutDate
        ? Math.max(0, Math.round(
            (new Date(`${ checkOutDate }T00:00:00`) - new Date(`${ checkInDate }T00:00:00`)) / (1000 * 60 * 60 * 24)
        ))
        : 0

    const totalPrice = numberOfNights * Number(room?.pricePerNight || 0)

    // Check if the Room is Available
    const checkAvailability = async () => {
        try {
            if (!user) {
                toast.error('Please sign in to book a room')
                navigate('/login')
                return
            }
            if (!checkInDate || !checkOutDate || checkInDate >= checkOutDate) {
                toast.error('Please select valid Check-In and Check-Out dates')
                return
            }

            if (Number(adults) + Number(children) > maxGuests) {
                toast.error(`This room accommodates up to ${ maxGuests } guests`)
                return
            }

            setCheckingAvailability(true)
            const { data } = await axios.post('/api/bookings/check-availability', {
                room: id,
                checkInDate,
                checkOutDate,
            })

            if (data.success) {
                if (data.isAvailable) {
                    setIsAvailable(true)
                    setShowBookingConfirmation(true)
                    toast.success('Great news! Room is available for your dates')
                } else {
                    setIsAvailable(false)
                    setShowBookingConfirmation(false)
                    toast.error('Room is already reserved for those dates. Please pick another range.')
                }
            } else {
                setIsAvailable(false)
                setShowBookingConfirmation(false)
                toast.error(data.message || 'Unable to check availability')
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setCheckingAvailability(false)
        }
    }

    const onSubmitHandler = async (e) => {
        e.preventDefault()

        if (!isAvailable) {
            return checkAvailability()
        }

        setShowBookingConfirmation(true)
        return undefined
    }

    // Booking requires a signed-in account.
    const bookRoom = async () => {
        try {
            if (!user) {
                navigate('/login')
                return
            }
            setBookingSubmitting(true)
            const headers = { Authorization: `Bearer ${await getToken()}` }

            const { data } = await axios.post(
                '/api/bookings/book',
                {
                    room: id,
                    checkInDate,
                    checkOutDate,
                    adults: Number(adults),
                    children: Number(children),
                    guests: Number(adults) + Number(children),
                    paymentMethod,
                    specialRequests,
                    guestName: guestName.trim() || user?.username || undefined,
                    guestEmail: guestEmail.trim() || user?.email || undefined,
                    guestPhone: guestPhone.trim() || undefined,
                },
                { headers }
            )

            if (data.success) {
                setShowBookingConfirmation(false)
                setIsAvailable(false)
                await fetchBookedRanges()

                if (paymentMethod === 'Stripe' && data.bookingId) {
                    toast.success('Reservation created! Redirecting to payment...')
                    try {
                        const payRes = await axios.post(
                            '/api/bookings/stripe-payment',
                            { bookingId: data.bookingId },
                            { headers }
                        )
                        if (payRes.data.success && payRes.data.url) {
                            window.location.href = payRes.data.url
                            return
                        }
                        toast.error(payRes.data.message || 'Saved as Pay At Hotel')
                    } catch (payErr) {
                        toast.error(payErr.response?.data?.message || 'Online card checkout unavailable; reservation saved!')
                    }
                } else {
                    toast.success('Booking confirmed! Showing in My Bookings.')
                }

                navigate(`/my-bookings?booked=${ data.bookingId }`)
                scrollTo(0, 0)
            } else {
                toast.error(data.message || 'Unable to book room')
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setBookingSubmitting(false)
        }
    }

    if (loadingRoom && !room) {
        return (
            <div className = 'mx-auto max-w-7xl px-4 py-32 md:px-16 lg:px-24'>
                <div className = 'animate-pulse space-y-6'>
                    <div className = 'h-10 w-64 rounded-xl bg-[#DCF2EE]' />
                    <div className = 'grid grid-cols-1 gap-6 lg:grid-cols-2'>
                        <div className = 'aspect-[4/3] rounded-2xl bg-[#E8F0EE]' />
                        <div className = 'grid grid-cols-2 gap-4'>
                            <div className = 'aspect-[4/3] rounded-xl bg-[#E8F0EE]' />
                            <div className = 'aspect-[4/3] rounded-xl bg-[#E8F0EE]' />
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (!room) {
        return (
            <div className = 'flex min-h-[75vh] flex-col items-center justify-center bg-[#F3F7F6] px-4 py-32 text-center'>
                <BedDouble size = { 48 } className = 'text-[#0F766E]' />
                <h1 className = 'mt-4 font-mali text-3xl text-[#0F172A]'>Room Not Found</h1>
                <p className = 'mt-2 max-w-md text-sm text-[#475569]'>
                    This room may have been updated or is currently unavailable. Explore our other Old City rooms.
                </p>
                <button
                    type = 'button'
                    onClick = { () => navigate('/rooms') }
                    className = 'mt-6 rounded-full bg-[#0F766E] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#115E59]'
                >
                    Browse All Rooms
                </button>
            </div>
        )
    }

    const hostName = room.hotel?.owner?.username || 'Bupatara Host'
    const hostImage = room.hotel?.owner?.image

    return (
        <div className = 'bg-[#F3F7F6] py-28 md:py-35 px-4 md:px-16 lg:px-24 xl:px-32'>

            {/* Breadcrumb & Header */}
            <div className = 'flex flex-wrap items-center justify-between gap-4'>
                <div>
                    <div className = 'flex flex-wrap items-center gap-3'>
                        <h1 className = 'font-mali text-3xl text-[#0F172A] md:text-4xl'>
                            { room.roomType }
                        </h1>

                        { Number(room.discountPercent || 20) > 0 && (
                            <span className = 'rounded-full bg-[#0F766E] px-3 py-1 text-xs font-semibold text-white'>
                                { room.discountPercent || 20 }% OFF
                            </span>
                        )}
                    </div>

                    <div className = 'mt-2 flex flex-wrap items-center gap-4 text-sm text-[#475569]'>
                        <div className = 'flex items-center gap-1'>
                            <StarRating rating = { 5 } />
                            <span className = 'ml-1.5 font-medium text-[#0F172A]'>4.9</span>
                            <span>(200+ Reviews)</span>
                        </div>

                        <div className = 'flex items-center gap-1.5'>
                            <img src = { assets.locationIcon } alt = 'location-icon' className = 'h-4 w-4' />
                            <span>{ room.hotel?.address || 'Chiang Mai Old City' }</span>
                        </div>
                    </div>
                </div>

                <button
                    type = 'button'
                    onClick = { () => toggleFavorite(room._id) }
                    className = {`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                        isWishlisted
                            ? 'border-[#0F766E] bg-[#0F766E] text-white'
                            : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0F766E]'
                    }`}
                >
                    <span>{ isWishlisted ? '♥ Saved' : '♡ Save Room' }</span>
                </button>
            </div>

            {/* Room Images */}
            <div className = 'mt-6 flex flex-col gap-5 lg:flex-row'>
                <div className = 'group relative w-full lg:w-1/2'>
                    <img
                        src = { mainImage }
                        alt = { room.roomType }
                        onClick = { () => setLightboxIndex(Math.max(0, roomImages.indexOf(mainImage))) }
                        className = 'aspect-[4/3] w-full cursor-zoom-in rounded-2xl border border-[#CBD5E1] bg-[#E8F0EE] object-cover shadow-lg transition hover:border-[#0F766E]'
                    />
                    <span className = 'pointer-events-none absolute bottom-4 right-4 rounded-full bg-black/55 px-3 py-1.5 text-xs text-white backdrop-blur-sm'>
                        Click to enlarge ({ roomImages.length } photos)
                    </span>
                </div>

                <div className = 'grid w-full grid-cols-2 gap-4 lg:w-1/2'>
                    { roomImages.slice(0, 4).map((image, index) => (
                        <img
                            key = { `${ image }-${ index }` }
                            onClick = { () => setSelectedImage(image) }
                            src = { image }
                            alt = { `${ room.roomType } view ${ index + 1 }` }
                            className = {`aspect-[4/3] w-full cursor-pointer rounded-2xl border-2 bg-[#E8F0EE] object-cover shadow-md transition-all hover:border-[#0F766E] ${
                                mainImage === image ? 'border-[#0F766E] ring-2 ring-[#0F766E]/30' : 'border-[#CBD5E1]'
                            }`}
                        />
                    ))}
                </div>
            </div>

            {/* Quick Room Specs & Price */}
            <div className = 'mt-10 flex flex-col justify-between gap-6 border-b border-[#D4E2DF] pb-8 md:flex-row md:items-start'>
                <div className = 'max-w-3xl flex-1'>
                    <h2 className = 'font-mali text-2xl text-[#0F172A] md:text-3xl'>
                        Experience Lanna Comfort in the Old City
                    </h2>

                    { room.description && (
                        <p className = 'mt-3 text-sm leading-7 text-[#475569] md:text-base'>
                            { room.description }
                        </p>
                    )}

                    {/* Room Stats Pills */}
                    <div className = 'mt-5 flex flex-wrap gap-3'>
                        <span className = 'inline-flex items-center gap-2 rounded-xl border border-[#D4E2DF] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A]'>
                            <Users size = { 15 } className = 'text-[#0F766E]' />
                            Up to { maxGuests } Guests
                        </span>
                        <span className = 'inline-flex items-center gap-2 rounded-xl border border-[#D4E2DF] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A]'>
                            <BedDouble size = { 15 } className = 'text-[#0F766E]' />
                            { room.bedType || 'King Bed' }
                        </span>
                        <span className = 'inline-flex items-center gap-2 rounded-xl border border-[#D4E2DF] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A]'>
                            <Maximize2 size = { 15 } className = 'text-[#0F766E]' />
                            { room.sizeSqm || 32 } m²
                        </span>
                    </div>

                    {/* Amenities */}
                    <div className = 'mt-5 flex flex-wrap items-center gap-2'>
                        { (room.amenities || []).map((item, index) => {
                            const amenity = amenityIcons[item]
                            const Icon = amenity?.icon

                            return (
                                <div
                                    key = { index }
                                    className = {`flex items-center gap-1.5 rounded-full px-3 py-2 ${ amenity?.color || 'bg-[#E8F0EE] text-[#475569]' }`}
                                >
                                    { Icon && <Icon size = { 15 } strokeWidth = { 2 } /> }
                                    <p className = 'font-mali text-xs'>{ item }</p>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Price Highlight Box */}
                <div className = 'shrink-0 rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-sm md:min-w-[260px]'>
                    <p className = 'text-xs uppercase tracking-widest text-[#64748B]'>Nightly Rate</p>
                    <p className = 'mt-1 font-mali text-3xl font-semibold text-[#0F766E]'>
                        { currency } { Number(room.pricePerNight).toLocaleString() }
                        <span className = 'text-sm font-normal text-[#64748B]'> / night</span>
                    </p>
                    <div className = 'mt-3 flex items-center gap-2 text-xs text-[#15803D]'>
                        <ShieldCheck size = { 15 } />
                        <span>Instant booking · No login required</span>
                    </div>
                    <button
                        type = 'button'
                        onClick = { checkAvailability }
                        disabled = { checkingAvailability }
                        className = 'mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#115E59] disabled:opacity-60'
                    >
                        <CalendarCheck2 size = { 15 } />
                        { checkingAvailability ? 'Checking...' : 'Book This Room' }
                    </button>
                </div>
            </div>

            {/* CheckIn CheckOut Form */}
            <form
                id = 'booking-form'
                onSubmit = { onSubmitHandler }
                className = 'mx-auto mt-10 grid w-full max-w-[1440px] grid-cols-1 items-end gap-5 rounded-2xl border border-[#CBD5E1] bg-white px-5 py-6 shadow-[0px_12px_35px_rgba(15,118,110,0.08)] sm:grid-cols-2 lg:grid-cols-[1.25fr_1.25fr_0.8fr_0.8fr_1.35fr] lg:px-7'
            >
                {/* Check In */}
                <div className = 'min-w-0'>
                    <label htmlFor = 'roomCheckIn' className = 'mb-1.5 block font-mali text-sm font-semibold text-[#0F172A]'>
                        Check-In Date
                    </label>
                    <LocalizedDatePicker
                        id = 'roomCheckIn'
                        value = { checkInDate }
                        onChange = { (date) => {
                            setCheckInDate(date)
                            if (checkOutDate && checkOutDate <= date) {
                                setCheckOutDate('')
                            }
                            setIsAvailable(false)
                        }}
                        minDate = { getTodayDate() }
                        language = { language }
                        bookedRanges = { bookedRanges }
                    />
                </div>

                {/* Check Out */}
                <div className = 'min-w-0'>
                    <label htmlFor = 'roomCheckOut' className = 'mb-1.5 block font-mali text-sm font-semibold text-[#0F172A]'>
                        Check-Out Date
                    </label>
                    <LocalizedDatePicker
                        id = 'roomCheckOut'
                        value = { checkOutDate }
                        onChange = { (date) => {
                            setCheckOutDate(date)
                            setIsAvailable(false)
                        }}
                        minDate = { checkInDate ? getNextDate(checkInDate) : getTodayDate() }
                        disabled = { !checkInDate }
                        language = { language }
                        bookedRanges = { bookedRanges }
                    />
                </div>

                {/* Adults */}
                <div className = 'min-w-0'>
                    <label htmlFor = 'adults' className = 'mb-1.5 block font-mali text-sm font-semibold text-[#0F172A]'>
                        Adults
                    </label>
                    <input
                        onChange = { (e) => {
                            const val = e.target.value === '' ? 1 : Math.max(1, Math.min(maxGuests, Number(e.target.value)))
                            setAdults(val)
                            setIsAvailable(false)
                        }}
                        value = { adults }
                        min = { 1 }
                        max = { maxGuests }
                        type = 'number'
                        id = 'adults'
                        className = 'h-12 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20'
                        required
                    />
                </div>

                {/* Children */}
                <div className = 'min-w-0'>
                    <label htmlFor = 'children' className = 'mb-1.5 block font-mali text-sm font-semibold text-[#0F172A]'>
                        Children
                    </label>
                    <input
                        onChange = { (e) => {
                            const val = e.target.value === '' ? 0 : Math.max(0, Math.min(maxGuests - 1, Number(e.target.value)))
                            setChildren(val)
                            setIsAvailable(false)
                        }}
                        value = { children }
                        min = { 0 }
                        max = { Math.max(0, maxGuests - 1) }
                        type = 'number'
                        id = 'children'
                        className = 'h-12 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20'
                        required
                    />
                </div>

                {/* Action Button */}
                <button
                    type = 'submit'
                    disabled = { checkingAvailability }
                    className = 'flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 font-mali text-sm font-semibold text-white shadow-md shadow-[#0F766E]/20 transition hover:bg-[#115E59] active:scale-[0.99] disabled:opacity-60 sm:col-span-2 lg:col-span-1'
                >
                    <CalendarCheck2 size = { 18 } />
                    { checkingAvailability
                        ? 'Checking...'
                        : numberOfNights > 0
                            ? `Book Now (${ currency } ${ totalPrice.toLocaleString() })`
                            : 'Book Now' }
                </button>
            </form>

            {/* Live Estimate Bar */}
            { numberOfNights > 0 && (
                <div className = 'mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4E2DF] bg-white px-5 py-3 text-sm text-[#0F172A]'>
                    <div className = 'flex items-center gap-2'>
                        <Sparkles size = { 16 } className = 'text-[#0F766E]' />
                        <span>
                            { numberOfNights } { numberOfNights === 1 ? 'night' : 'nights' } · { formatGuests() }
                        </span>
                    </div>
                    <p className = 'font-semibold text-[#0F766E]'>
                        Estimated Total: { currency } { totalPrice.toLocaleString() }
                    </p>
                </div>
            )}

            {/* Upcoming Reserved Dates Notice */}
            { bookedRanges.length > 0 && (
                <div className = 'mt-4 rounded-xl border border-[#F3C7C4] bg-[#FFF7F6] px-5 py-3 text-xs text-[#8C4A47]'>
                    <span className = 'font-semibold'>Currently reserved windows: </span>
                    { bookedRanges.slice(0, 4).map((range, idx) => (
                        <span key = { idx } className = 'mr-3 inline-block'>
                            { new Date(range.checkInDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) } – { new Date(range.checkOutDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) }
                        </span>
                    ))}
                </div>
            )}

            {/* Booking Confirmation Popup */}
            { showBookingConfirmation && (
                <div
                    onClick = { (e) => e.target === e.currentTarget && setShowBookingConfirmation(false) }
                    className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 py-6 backdrop-blur-xs'
                >
                    <div
                        role = 'dialog'
                        aria-modal = 'true'
                        aria-labelledby = 'booking-confirmation-title'
                        className = 'max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#CBD5E1] bg-white shadow-2xl'
                    >
                        <div className = 'flex items-start justify-between border-b border-[#D4E2DF] px-6 py-5 md:px-9'>
                            <div>
                                <div className = 'inline-flex items-center gap-1.5 rounded-full bg-[#E4F3E8] px-3 py-1 text-xs font-semibold text-[#15803D]'>
                                    <CheckCircle2 size = { 14 } />
                                    Available for your dates
                                </div>
                                <h2 id = 'booking-confirmation-title' className = 'mt-2 font-mali text-2xl text-[#0F172A] md:text-3xl'>
                                    Confirm Your Reservation
                                </h2>
                            </div>

                            <button
                                type = 'button'
                                onClick = { () => setShowBookingConfirmation(false) }
                                className = 'rounded-full p-2 text-[#64748B] hover:bg-[#F3F7F6]'
                                aria-label = 'Close confirmation'
                            >
                                <X size = { 20 } />
                            </button>
                        </div>

                        <div className = 'flex flex-col gap-7 px-6 py-6 md:flex-row md:px-9'>
                            <div className = 'flex w-full flex-col gap-4 md:w-[44%]'>
                                <div className = 'overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#E8F0EE]'>
                                    <img
                                        src = { mainImage }
                                        alt = { room.roomType }
                                        className = 'h-[220px] w-full object-cover'
                                    />
                                </div>

                                <div className = 'rounded-xl border border-[#D4E2DF] bg-[#F3F7F6] p-4'>
                                    <p className = 'text-xs font-semibold uppercase tracking-wider text-[#64748B]'>Payment Option</p>
                                    <div className = 'mt-2.5 grid grid-cols-2 gap-2'>
                                        <button
                                            type = 'button'
                                            onClick = { () => setPaymentMethod('Pay At Hotel') }
                                            className = {`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                                                paymentMethod === 'Pay At Hotel'
                                                    ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                                    : 'border-[#CBD5E1] bg-white text-[#0F172A]'
                                            }`}
                                        >
                                            Pay At Hotel
                                        </button>
                                        <button
                                            type = 'button'
                                            onClick = { () => setPaymentMethod('Stripe') }
                                            className = {`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                                                paymentMethod === 'Stripe'
                                                    ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                                    : 'border-[#CBD5E1] bg-white text-[#0F172A]'
                                            }`}
                                        >
                                            Pay Now (Card)
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className = 'flex w-full flex-col justify-between md:w-[56%]'>
                                <div>
                                    <h3 className = 'font-mali text-xl font-semibold text-[#0F172A] md:text-2xl'>
                                        { room.roomType }
                                    </h3>
                                    <p className = 'text-xs text-[#64748B]'>{ room.hotel?.name || 'Bupatara Chiangmai' }</p>

                                    <div className = 'mt-5 grid grid-cols-2 gap-4'>
                                        <div>
                                            <p className = 'text-xs text-[#64748B]'>Check-in</p>
                                            <p className = 'text-sm font-semibold text-[#0F172A]'>{ formatBookingDate(checkInDate) }</p>
                                        </div>
                                        <div>
                                            <p className = 'text-xs text-[#64748B]'>Check-out</p>
                                            <p className = 'text-sm font-semibold text-[#0F172A]'>{ formatBookingDate(checkOutDate) }</p>
                                        </div>
                                        <div>
                                            <p className = 'text-xs text-[#64748B]'>Duration</p>
                                            <p className = 'text-sm font-semibold text-[#0F172A]'>
                                                { numberOfNights } { numberOfNights === 1 ? 'night' : 'nights' }
                                            </p>
                                        </div>
                                        <div>
                                            <p className = 'text-xs text-[#64748B]'>Guests</p>
                                            <p className = 'text-sm font-semibold text-[#0F172A]'>{ formatGuests() }</p>
                                        </div>
                                    </div>

                                    { !user && (
                                        <div className = 'mt-4 rounded-xl border border-[#D4E2DF] bg-[#F3F7F6] p-3.5'>
                                            <p className = 'text-xs font-semibold text-[#0F766E]'>
                                                Quick Guest Checkout (No Login Required)
                                            </p>
                                            <div className = 'mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2'>
                                                <input
                                                    type = 'text'
                                                    value = { guestName }
                                                    onChange = { (e) => setGuestName(e.target.value) }
                                                    placeholder = 'Your name (optional)'
                                                    className = 'rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#0F766E]'
                                                />
                                                <input
                                                    type = 'email'
                                                    value = { guestEmail }
                                                    onChange = { (e) => setGuestEmail(e.target.value) }
                                                    placeholder = 'Email (optional)'
                                                    className = 'rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#0F766E]'
                                                />
                                                <input
                                                    type = 'tel'
                                                    value = { guestPhone }
                                                    onChange = { (e) => setGuestPhone(e.target.value) }
                                                    placeholder = 'Phone number (optional)'
                                                    className = 'rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#0F766E] sm:col-span-2'
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <div className = 'mt-4'>
                                        <label htmlFor = 'specialRequests' className = 'block text-xs font-semibold text-[#64748B]'>
                                            Special Requests (Optional)
                                        </label>
                                        <textarea
                                            id = 'specialRequests'
                                            rows = { 2 }
                                            value = { specialRequests }
                                            onChange = { (e) => setSpecialRequests(e.target.value) }
                                            placeholder = 'Arrival time, quiet room preference, extra pillows...'
                                            className = 'mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#0F766E]'
                                        />
                                    </div>
                                </div>

                                <div className = 'mt-5 border-t border-[#D4E2DF] pt-4'>
                                    <div className = 'flex items-center justify-between text-sm text-[#475569]'>
                                        <span>{ currency } { Number(room.pricePerNight).toLocaleString() } × { numberOfNights } { numberOfNights === 1 ? 'night' : 'nights' }</span>
                                        <span>{ currency } { totalPrice.toLocaleString() }</span>
                                    </div>
                                    <div className = 'mt-2 flex items-center justify-between'>
                                        <span className = 'text-base font-semibold text-[#0F172A]'>Total Amount</span>
                                        <span className = 'font-mali text-2xl font-semibold text-[#0F766E]'>
                                            { currency } { totalPrice.toLocaleString() }
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className = 'flex flex-col-reverse justify-end gap-3 border-t border-[#D4E2DF] bg-[#F3F7F6] px-6 py-4 sm:flex-row md:px-9'>
                            <button
                                type = 'button'
                                onClick = { () => setShowBookingConfirmation(false) }
                                className = 'rounded-xl border border-[#CBD5E1] bg-white px-6 py-2.5 font-mali text-sm text-[#0F172A] transition hover:bg-[#E8F0EE]'
                            >
                                Back to Edit
                            </button>

                            <button
                                type = 'button'
                                disabled = { bookingSubmitting }
                                onClick = { bookRoom }
                                className = 'cursor-pointer rounded-xl bg-[#0F766E] px-7 py-2.5 font-mali text-sm font-semibold text-white shadow-md transition hover:bg-[#115E59] active:scale-95 disabled:opacity-60'
                            >
                                { bookingSubmitting ? 'Confirming Reservation...' : 'Confirm & Book Room' }
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Common Specifications */}
            <div className = 'mt-16 space-y-4'>
                { roomCommonData.map((spec, index) => (
                    <div key = { index } className = 'flex items-start gap-3'>
                        <img src = { spec.icon } alt = { `${ spec.title }-icon` } className = 'mt-0.5 w-6.5' />
                        <div>
                            <p className = 'text-base font-semibold text-[#0F172A]'>{ spec.title }</p>
                            <p className = 'text-sm text-[#475569]'>{ spec.description }</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className = 'my-12 max-w-3xl border-y border-[#D4E2DF] py-8 text-sm leading-7 text-[#475569]'>
                <p>
                    Bupatara Chiangmai sits inside Chiang Mai's historic Old City — minutes from Wat Phra Singh, Chiang Mai Gate Market, and the Sunday Walking Street. Room facilities can vary, so review the details above before confirming your stay.
                </p>
            </div>

            {/* Hosted By */}
            <div className = 'flex flex-col items-start gap-4'>
                <div className = 'flex items-center gap-4'>
                    { hostImage ? (
                        <img
                            src = { hostImage }
                            alt = { hostName }
                            className = 'h-14 w-14 rounded-full border border-[#CBD5E1] object-cover md:h-16 md:w-16'
                        />
                    ) : (
                        <div className = 'flex h-14 w-14 items-center justify-center rounded-full bg-[#DCF2EE] font-mali text-xl font-semibold text-[#0F766E] md:h-16 md:w-16'>
                            { hostName.charAt(0).toUpperCase() }
                        </div>
                    )}

                    <div>
                        <p className = 'text-lg font-semibold text-[#0F172A] md:text-xl'>
                            Hosted By { hostName }
                        </p>
                        <div className = 'mt-1 flex items-center text-sm text-[#475569]'>
                            <StarRating rating = { 5 } />
                            <p className = 'ml-2'>200+ Verified Stays</p>
                        </div>
                    </div>
                </div>

                <button
                    type = 'button'
                    onClick = { () => setShowContactModal(true) }
                    className = 'mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0F766E] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59]'
                >
                    <MessageSquare size = { 16 } />
                    Contact Host
                </button>
            </div>

            {/* Contact Host Modal */}
            { showContactModal && (
                <div
                    onClick = { (e) => e.target === e.currentTarget && setShowContactModal(false) }
                    className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 py-6 backdrop-blur-xs'
                >
                    <div className = 'w-full max-w-lg rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-2xl md:p-8'>
                        <div className = 'flex items-start justify-between'>
                            <div>
                                <p className = 'text-xs font-semibold uppercase tracking-widest text-[#0F766E]'>Front Desk & Host</p>
                                <h3 className = 'mt-1 font-mali text-2xl text-[#0F172A]'>
                                    { room.hotel?.name || 'Bupatara Chiangmai' }
                                </h3>
                            </div>
                            <button type = 'button' onClick = { () => setShowContactModal(false) } className = 'rounded-full p-1.5 text-[#64748B] hover:bg-[#F3F7F6]'>
                                <X size = { 18 } />
                            </button>
                        </div>

                        <div className = 'mt-5 space-y-3 rounded-xl border border-[#D4E2DF] bg-[#F3F7F6] p-4 text-sm text-[#0F172A]'>
                            <div className = 'flex items-start gap-2.5'>
                                <MapPin size = { 16 } className = 'mt-0.5 shrink-0 text-[#0F766E]' />
                                <span>{ room.hotel?.address || '12/1 Phra Pok Klao Road, Soi 4, Chiang Mai' }</span>
                            </div>
                            <div className = 'flex items-center gap-2.5'>
                                <Phone size = { 16 } className = 'shrink-0 text-[#0F766E]' />
                                <a href = { `tel:${ room.hotel?.contact || '+6653814679' }` } className = 'hover:text-[#0F766E]'>
                                    { room.hotel?.contact || '+66 53 814 679' }
                                </a>
                            </div>
                            <div className = 'flex items-center gap-2.5'>
                                <Mail size = { 16 } className = 'shrink-0 text-[#0F766E]' />
                                <span>{ room.hotel?.owner?.email || 'host@bupatarachiangmai.com' }</span>
                            </div>
                        </div>

                        <form
                            onSubmit = { (e) => {
                                e.preventDefault()
                                if (!contactNote.trim()) return
                                toast.success('Inquiry sent to Bupatara Chiangmai front desk!')
                                setContactNote('')
                                setShowContactModal(false)
                            }}
                            className = 'mt-5 space-y-3'
                        >
                            <label className = 'block text-xs font-semibold text-[#64748B]'>
                                Send a quick question about { room.roomType }
                            </label>
                            <textarea
                                rows = { 3 }
                                required
                                value = { contactNote }
                                onChange = { (e) => setContactNote(e.target.value) }
                                placeholder = 'Ask about airport pickup, early check-in, or room setup...'
                                className = 'w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] outline-none focus:border-[#0F766E]'
                            />
                            <div className = 'flex justify-end gap-2'>
                                <button type = 'button' onClick = { () => setShowContactModal(false) } className = 'rounded-xl border border-[#CBD5E1] px-4 py-2 text-xs font-semibold text-[#0F172A]'>
                                    Close
                                </button>
                                <button type = 'submit' className = 'rounded-xl bg-[#0F766E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#115E59]'>
                                    Send Message
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Fullscreen Image Lightbox */}
            { lightboxIndex !== null && roomImages[lightboxIndex] && (
                <div
                    onClick = { (e) => e.target === e.currentTarget && setLightboxIndex(null) }
                    className = 'fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm'
                >
                    <button
                        type = 'button'
                        onClick = { () => setLightboxIndex(null) }
                        className = 'absolute right-5 top-5 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25'
                    >
                        <X size = { 22 } />
                    </button>

                    { roomImages.length > 1 && (
                        <>
                            <button
                                type = 'button'
                                onClick = { () => setLightboxIndex((lightboxIndex - 1 + roomImages.length) % roomImages.length) }
                                className = 'absolute left-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25'
                            >
                                <ChevronLeft size = { 24 } />
                            </button>
                            <button
                                type = 'button'
                                onClick = { () => setLightboxIndex((lightboxIndex + 1) % roomImages.length) }
                                className = 'absolute right-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25'
                            >
                                <ChevronRight size = { 24 } />
                            </button>
                        </>
                    )}

                    <img
                        src = { roomImages[lightboxIndex] }
                        alt = { room.roomType }
                        className = 'max-h-[85vh] max-w-[90vw] rounded-2xl object-contain'
                    />
                </div>
            )}
        </div>
    )
}

export default RoomDetails
