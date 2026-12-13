import React, { useEffect, useMemo, useState } from 'react'
import {
    Wifi, Coffee, Bell, Mountain, Waves, TreePine, Camera, Sofa,
    Car, Cigarette, Accessibility, AirVent, Tv, Bath, Wind,
    ChevronDown, ChevronUp, Search, Heart, Users, Maximize2, CheckCircle2, AlertCircle, CalendarCheck2
} from 'lucide-react'
import { assets } from '../assets/assets'
import { useSearchParams } from 'react-router-dom'
import StarRating from '../components/StarRating'
import { useAppContext } from '../context/AppContext'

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

const amenityOrder = [
    'Free Wi-Fi',
    'Free Breakfast',
    'Room Service',
    'Mountain View',
    'Pool Access',
    'Garden',
    'Parking',
    'Furniture Included',
    'Security Cameras',
    'Accessible to Disabled',
    'Smoking Area',
    'Air Conditioning',
    'TV',
    'Private Bathroom',
    'Hair Dryer',
]

const priceRanges = [
    { key: '0-2500', label: 'Under 2,500', min: 0, max: 2500 },
    { key: '2501-4000', label: '2,501 to 4,000', min: 2501, max: 4000 },
    { key: '4001-6000', label: '4,001 to 6,000', min: 4001, max: 6000 },
    { key: '6001-999999', label: 'Above 6,000', min: 6001, max: 999999 },
]

const sortOptions = [
    'Price Low to High',
    'Price High to Low',
    'Newest First',
]

const CheckBox = ({ label, selected = false, onChange = () => {} }) => (
    <label className = 'mt-2 flex cursor-pointer items-center gap-3 text-sm text-[#475569]'>
        <input
            type = 'checkbox'
            checked = { selected }
            onChange = { (e) => onChange(e.target.checked) }
            className = 'accent-[#0F766E]'
        />
        <span className = 'font-mali select-none'>{ label }</span>
    </label>
)

const RadioButton = ({ label, selected = false, onChange = () => {} }) => (
    <label className = 'mt-2 flex cursor-pointer items-center gap-3 text-sm text-[#475569]'>
        <input
            type = 'radio'
            name = 'sortOption'
            checked = { selected }
            onChange = { () => onChange(label) }
            className = 'accent-[#0F766E]'
        />
        <span className = 'font-mali select-none'>{ label }</span>
    </label>
)

const AllRooms = () => {
    const [ searchParams, setSearchParams ] = useSearchParams()
    const { rooms, axios, navigate, currency, favoriteRoomIds, toggleFavorite } = useAppContext()

    const checkInParam = searchParams.get('checkIn') || ''
    const checkOutParam = searchParams.get('checkOut') || ''
    const adultsParam = Number(searchParams.get('adults')) || 0
    const childrenParam = Number(searchParams.get('children')) || 0
    const requestedGuests = adultsParam + childrenParam

    const [ dateScopedRooms, setDateScopedRooms ] = useState(null)
    const [ openFilters, setOpenFilters ] = useState(false)
    const [ searchQuery, setSearchQuery ] = useState('')
    const [ savedOnly, setSavedOnly ] = useState(false)
    const [ availableOnly, setAvailableOnly ] = useState(Boolean(checkInParam && checkOutParam))
    const [ selectedFilters, setSelectedFilters ] = useState({
        roomType: [],
        priceRange: [],
    })
    const [ selectedSort, setSelectedSort ] = useState('')
    const [ expandedAmenities, setExpandedAmenities ] = useState({})

    useEffect(() => {
        if (!checkInParam || !checkOutParam) {
            return undefined
        }

        let active = true
        const loadDatedRooms = async () => {
            try {
                const { data } = await axios.get('/api/rooms', {
                    params: { checkInDate: checkInParam, checkOutDate: checkOutParam }
                })
                if (active && data.success) {
                    setDateScopedRooms(data.rooms || [])
                }
            } catch {
                // fallback to context rooms
            }
        }
        loadDatedRooms()
        return () => { active = false }
    }, [ checkInParam, checkOutParam, axios ])

    const activeRoomList = (checkInParam && checkOutParam && dateScopedRooms) ? dateScopedRooms : rooms

    const roomTypes = useMemo(() => {
        const uniqueRoomTypes = new Map()
        activeRoomList.forEach((room) => {
            const roomType = room.roomType?.trim()
            if (roomType && !uniqueRoomTypes.has(roomType.toLowerCase())) {
                uniqueRoomTypes.set(roomType.toLowerCase(), roomType)
            }
        })
        return [ ...uniqueRoomTypes.values() ].sort((a, b) => a.localeCompare(b))
    }, [ activeRoomList ])

    const handleFilterChange = (checked, value, type) => {
        setSelectedFilters((prevFilters) => {
            const currentList = prevFilters[type] || []
            const nextList = checked
                ? (currentList.includes(value) ? currentList : [ ...currentList, value ])
                : currentList.filter((item) => item !== value)

            return {
                ...prevFilters,
                [type]: nextList,
            }
        })
    }

    const filteredRooms = useMemo(() => {
        const destination = (searchParams.get('destination') || '').trim().toLowerCase()
        const query = searchQuery.trim().toLowerCase()

        const matching = activeRoomList.filter((room) => {
            const matchesType = selectedFilters.roomType.length === 0 || selectedFilters.roomType.includes(room.roomType)

            const matchesPrice = selectedFilters.priceRange.length === 0 || selectedFilters.priceRange.some((rangeKey) => {
                const found = priceRanges.find((item) => item.key === rangeKey)
                return found && room.pricePerNight >= found.min && room.pricePerNight <= found.max
            })

            const matchesDestination = !destination || [
                room.hotel?.city,
                room.hotel?.name,
                room.hotel?.address,
                room.roomType,
            ].some((field) => String(field || '').toLowerCase().includes(destination))

            const matchesSearch = !query || [
                room.roomType,
                room.description,
                room.hotel?.name,
                room.hotel?.city,
                ...(room.amenities || []),
            ].some((field) => String(field || '').toLowerCase().includes(query))

            const matchesSaved = !savedOnly || favoriteRoomIds.includes(room._id)
            const matchesGuests = requestedGuests <= 0 || Number(room.maxGuests || 4) >= requestedGuests
            const matchesDateAvail = !availableOnly || !checkInParam || !checkOutParam || room.isAvailableForDates !== false

            return matchesType && matchesPrice && matchesDestination && matchesSearch && matchesSaved && matchesGuests && matchesDateAvail
        })

        return [ ...matching ].sort((a, b) => {
            if (selectedSort === 'Price Low to High') return a.pricePerNight - b.pricePerNight
            if (selectedSort === 'Price High to Low') return b.pricePerNight - a.pricePerNight
            if (selectedSort === 'Newest First') return new Date(b.createdAt) - new Date(a.createdAt)
            return 0
        })
    }, [ activeRoomList, selectedFilters, selectedSort, searchParams, searchQuery, savedOnly, favoriteRoomIds, requestedGuests, availableOnly, checkInParam, checkOutParam ])

    const clearFilters = () => {
        setSelectedFilters({ roomType: [], priceRange: [] })
        setSelectedSort('')
        setSearchQuery('')
        setSavedOnly(false)
        setAvailableOnly(false)
        setSearchParams({})
    }

    const toggleAmenities = (roomId) => {
        setExpandedAmenities((previous) => ({
            ...previous,
            [roomId]: !previous[roomId],
        }))
    }

    const buildRoomUrl = (roomId) => {
        const params = new URLSearchParams()
        if (checkInParam) params.set('checkIn', checkInParam)
        if (checkOutParam) params.set('checkOut', checkOutParam)
        if (adultsParam) params.set('adults', String(adultsParam))
        if (childrenParam) params.set('children', String(childrenParam))
        const qs = params.toString()
        return qs ? `/rooms/${ roomId }?${ qs }` : `/rooms/${ roomId }`
    }

    return (
        <div className = 'flex min-h-screen flex-col-reverse items-start justify-between gap-8 bg-[#F3F7F6] px-4 pt-28 pb-20 text-[#0F172A] md:px-16 md:pt-35 lg:flex-row lg:px-24 xl:px-32'>
            <div className = 'min-w-0 flex-1'>
                <div className = 'flex flex-col items-start text-left'>
                    <div className = 'flex flex-wrap items-center gap-3'>
                        <h1 className = 'font-mali text-4xl text-[#0F172A] md:text-[40px]'>Hotel Rooms</h1>
                        <span className = 'rounded-full bg-[#DCF2EE] px-3 py-1 text-xs font-semibold text-[#0F766E]'>
                            { filteredRooms.length } { filteredRooms.length === 1 ? 'room' : 'rooms' }
                        </span>
                    </div>

                    <p className = 'mt-2 text-sm text-[#475569]'>
                        Compare our curated Chiang Mai rooms, check live date availability, and book instantly — no account required.
                    </p>

                    { checkInParam && checkOutParam && (
                        <div className = 'mt-3 inline-flex flex-wrap items-center gap-2 rounded-full border border-[#BDE2C6] bg-[#E4F3E8] px-4 py-1.5 text-xs font-semibold text-[#27834A]'>
                            <CheckCircle2 size = { 14 } />
                            <span>Showing availability for { checkInParam } → { checkOutParam }</span>
                            { requestedGuests > 0 && <span>· { requestedGuests } Guests</span> }
                        </div>
                    )}
                </div>

                {/* Search Bar */}
                <div className = 'mt-6 flex flex-wrap items-center gap-3'>
                    <div className = 'relative min-w-[240px] flex-1'>
                        <Search size = { 16 } className = 'absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]' />
                        <input
                            type = 'text'
                            value = { searchQuery }
                            onChange = { (e) => setSearchQuery(e.target.value) }
                            placeholder = 'Search by room name, amenity (e.g. Pool Access, Mountain View)...'
                            className = 'w-full rounded-xl border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-4 text-sm text-[#0F172A] outline-none focus:border-[#0F766E]'
                        />
                    </div>

                    <button
                        type = 'button'
                        onClick = { () => setSavedOnly((prev) => !prev) }
                        className = {`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                            savedOnly
                                ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0F766E]'
                        }`}
                    >
                        <Heart size = { 14 } fill = { savedOnly ? 'currentColor' : 'none' } />
                        Saved ({ favoriteRoomIds.length })
                    </button>
                </div>

                { filteredRooms.length === 0 ? (
                    <div className = 'mt-10 rounded-3xl border border-[#D4E2DF] bg-white p-12 text-center'>
                        <p className = 'font-mali text-xl text-[#0F172A]'>No rooms match your current filters</p>
                        <p className = 'mt-2 text-sm text-[#475569]'>Try clearing some filters or adjusting your date range.</p>
                        <button
                            type = 'button'
                            onClick = { clearFilters }
                            className = 'mt-5 rounded-full bg-[#0F766E] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#115E59]'
                        >
                            Reset All Filters
                        </button>
                    </div>
                ) : (
                    filteredRooms.map((room) => {
                        const sortedAmenities = [ ...(room.amenities || []) ].sort((a, b) => {
                            const normalize = (item) => [ 'Free Wifi', 'Free WiFi' ].includes(item) ? 'Free Wi-Fi' : item
                            const aIndex = amenityOrder.indexOf(normalize(a))
                            const bIndex = amenityOrder.indexOf(normalize(b))
                            return (aIndex === -1 ? 99 : aIndex) - (bIndex === -1 ? 99 : bIndex)
                        })

                        const isExpanded = Boolean(expandedAmenities[room._id])
                        const visibleAmenities = isExpanded ? sortedAmenities : sortedAmenities.slice(0, 4)
                        const isSaved = favoriteRoomIds.includes(room._id)
                        const dateAvailable = room.isAvailableForDates !== false

                        return (
                            <div
                                key = { room._id }
                                className = 'flex flex-col items-start gap-6 border-b border-[#D4E2DF] py-8 last:border-0 md:flex-row'
                            >
                                <div className = 'relative w-full md:w-1/2'>
                                    <img
                                        onClick = { () => { navigate(buildRoomUrl(room._id)); scrollTo(0, 0) } }
                                        src = { room.images?.[0] || assets.regImage }
                                        alt = { room.roomType }
                                        title = 'View Room Details'
                                        className = 'aspect-[4/3] w-full cursor-pointer rounded-2xl border border-[#CBD5E1] bg-[#E8F0EE] object-cover shadow-md transition hover:opacity-95'
                                    />
                                    <button
                                        type = 'button'
                                        onClick = { () => toggleFavorite(room._id) }
                                        className = {`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-md transition ${
                                            isSaved ? 'bg-[#0F766E] text-white' : 'bg-white/90 text-[#64748B] hover:text-[#0F766E]'
                                        }`}
                                        aria-label = 'Toggle saved room'
                                    >
                                        <Heart size = { 16 } fill = { isSaved ? 'currentColor' : 'none' } />
                                    </button>
                                </div>

                                <div className = 'flex flex-1 flex-col gap-2 md:w-1/2'>
                                    <div className = 'flex flex-wrap items-center justify-between gap-2'>
                                        <p className = 'text-xs font-semibold uppercase tracking-wider text-[#0F766E]'>
                                            { room.hotel?.city || 'Chiang Mai' }
                                        </p>

                                        { checkInParam && checkOutParam && (
                                            <span className = {`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                                dateAvailable
                                                    ? 'bg-[#E4F3E8] text-[#27834A]'
                                                    : 'bg-[#FDE8E7] text-[#BD3F3C]'
                                            }`}>
                                                { dateAvailable ? <CheckCircle2 size = { 12 } /> : <AlertCircle size = { 12 } /> }
                                                { dateAvailable ? 'Available for dates' : 'Booked on selected dates' }
                                            </span>
                                        )}
                                    </div>

                                    <p
                                        onClick = { () => { navigate(buildRoomUrl(room._id)); scrollTo(0, 0) } }
                                        className = 'cursor-pointer font-mali text-2xl font-semibold text-[#0F172A] transition hover:text-[#0F766E] md:text-3xl'
                                    >
                                        { room.roomType }
                                    </p>

                                    <div className = 'flex items-center text-sm text-[#64748B]'>
                                        <StarRating rating = { 5 } />
                                        <p className = 'ml-2'>200+ Reviews</p>
                                    </div>

                                    <div className = 'mt-1 flex items-center gap-1.5 text-sm text-[#475569]'>
                                        <img src = { assets.locationIcon } alt = 'location-icon' className = 'h-4 w-4' />
                                        <span>{ room.hotel?.address || 'Chiang Mai Old City' }</span>
                                    </div>

                                    <div className = 'mt-1 flex flex-wrap gap-2 text-xs text-[#475569]'>
                                        <span className = 'inline-flex items-center gap-1 rounded-lg border border-[#D4E2DF] bg-white px-2.5 py-1'>
                                            <Users size = { 13 } className = 'text-[#0F766E]' /> Up to { room.maxGuests || 4 } guests
                                        </span>
                                        <span className = 'inline-flex items-center gap-1 rounded-lg border border-[#D4E2DF] bg-white px-2.5 py-1'>
                                            <Maximize2 size = { 13 } className = 'text-[#0F766E]' /> { room.sizeSqm || 32 } m²
                                        </span>
                                    </div>

                                    {/* Room Amenities */}
                                    <div className = 'mt-3 mb-4 flex flex-wrap items-center gap-2'>
                                        { visibleAmenities.map((item, index) => {
                                            const amenity = amenityIcons[item]
                                            const Icon = amenity?.icon

                                            return (
                                                <div
                                                    key = { index }
                                                    className = {`flex items-center gap-1.5 rounded-full px-3 py-1.5 ${ amenity?.color || 'bg-[#E8F0EE] text-[#475569]' }`}
                                                >
                                                    { Icon && <Icon size = { 14 } strokeWidth = { 2 } /> }
                                                    <p className = 'font-mali text-xs'>{ item }</p>
                                                </div>
                                            )
                                        })}

                                        { sortedAmenities.length > 4 && (
                                            <button
                                                type = 'button'
                                                onClick = { () => toggleAmenities(room._id) }
                                                className = 'inline-flex items-center gap-1 rounded-full bg-[#E8F0EE] px-3 py-1.5 font-mali text-xs text-[#475569] transition hover:bg-[#D4E2DF] hover:text-[#0F172A]'
                                            >
                                                { isExpanded ? (
                                                    <>Show less <ChevronUp size = { 14 } /></>
                                                ) : (
                                                    <>+{ sortedAmenities.length - 4 } more <ChevronDown size = { 14 } /></>
                                                )}
                                            </button>
                                        )}
                                    </div>

                                    <div className = 'mt-auto flex flex-wrap items-center justify-between gap-3 pt-2'>
                                        <p className = 'font-mali text-2xl font-semibold text-[#0F766E]'>
                                            { currency } { Number(room.pricePerNight).toLocaleString() }
                                            <span className = 'text-sm font-normal text-[#64748B]'> / night</span>
                                        </p>

                                        <div className = 'flex items-center gap-2'>
                                            <button
                                                type = 'button'
                                                onClick = { () => { navigate(buildRoomUrl(room._id)); scrollTo(0, 0) } }
                                                className = 'cursor-pointer rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition hover:border-[#0F766E] hover:text-[#0F766E]'
                                            >
                                                Details
                                            </button>
                                            <button
                                                type = 'button'
                                                onClick = { () => { navigate(`${ buildRoomUrl(room._id) }#booking-form`); scrollTo(0, 0) } }
                                                className = 'inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F766E] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#115E59]'
                                            >
                                                <CalendarCheck2 size = { 14 } />
                                                Book Now
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })
                )}
            </div>

            {/* Filters Sidebar */}
            <div className = 'w-full shrink-0 rounded-2xl border border-[#D4E2DF] bg-white text-[#475569] shadow-sm lg:sticky lg:top-28 lg:mt-4 lg:w-76'>
                <div className = {`flex items-center justify-between border-[#D4E2DF] px-5 py-3.5 lg:border-b ${ openFilters ? 'border-b' : '' }`}>
                    <p className = 'font-mali text-base font-semibold text-[#0F172A]'>Filters</p>

                    <div className = 'flex items-center gap-3 text-xs text-[#0F766E]'>
                        <button type = 'button' onClick = { clearFilters } className = 'cursor-pointer font-semibold hover:text-[#115E59]'>
                            CLEAR
                        </button>
                        <button type = 'button' onClick = { () => setOpenFilters(!openFilters) } className = 'font-semibold lg:hidden'>
                            { openFilters ? 'HIDE' : 'SHOW' }
                        </button>
                    </div>
                </div>

                <div className = {`${ openFilters ? 'block' : 'hidden lg:block' }`}>
                    { checkInParam && checkOutParam && (
                        <div className = 'border-b border-[#E2ECE9] px-5 py-4'>
                            <CheckBox
                                label = 'Available for selected dates'
                                selected = { availableOnly }
                                onChange = { (checked) => setAvailableOnly(checked) }
                            />
                        </div>
                    )}

                    <div className = 'px-5 pt-5'>
                        <p className = 'pb-2 font-mali text-sm font-semibold text-[#0F172A]'>Room Types</p>
                        { roomTypes.map((room, index) => (
                            <CheckBox
                                key = { index }
                                label = { room }
                                selected = { selectedFilters.roomType.includes(room) }
                                onChange = { (checked) => handleFilterChange(checked, room, 'roomType') }
                            />
                        ))}
                    </div>

                    <div className = 'px-5 pt-5'>
                        <p className = 'pb-2 font-mali text-sm font-semibold text-[#0F172A]'>Price Range</p>
                        { priceRanges.map((range) => (
                            <CheckBox
                                key = { range.key }
                                label = { `${ currency } ${ range.label }` }
                                selected = { selectedFilters.priceRange.includes(range.key) }
                                onChange = { (checked) => handleFilterChange(checked, range.key, 'priceRange') }
                            />
                        ))}
                    </div>

                    <div className = 'px-5 pt-5 pb-7'>
                        <p className = 'pb-2 font-mali text-sm font-semibold text-[#0F172A]'>Sort By</p>
                        { sortOptions.map((option, index) => (
                            <RadioButton
                                key = { index }
                                label = { option }
                                selected = { selectedSort === option }
                                onChange = { () => setSelectedSort(option) }
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AllRooms
