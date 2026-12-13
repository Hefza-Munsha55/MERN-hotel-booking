import React from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import { CalendarCheck2, Heart, Star, Users, Maximize2 } from 'lucide-react'

const HotelCard = ({ room, index }) => {
    const { currency, favoriteRoomIds, toggleFavorite, navigate } = useAppContext()
    const isSaved = favoriteRoomIds.includes(room._id)

    const handleWishlist = (event) => {
        event.preventDefault()
        event.stopPropagation()
        toggleFavorite(room._id)
    }

    const handleBookClick = (event) => {
        event.preventDefault()
        event.stopPropagation()
        navigate(`/rooms/${ room._id }#booking-form`)
        scrollTo(0, 0)
    }

    return (
        <Link
            to = { '/rooms/' + room._id }
            onClick = { () => scrollTo(0, 0) }
            className = 'group relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#D4E2DF] bg-white text-[#475569] shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#0F766E]/40 hover:shadow-xl hover:shadow-[#0F766E]/10'
        >
            {/* Room Image */}
            <div className = 'relative flex h-52 items-center justify-center overflow-hidden bg-[#E8F0EE]'>
                <img
                    src = { room.images?.[0] || assets.regImage }
                    alt = { room.roomType }
                    className = 'h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]'
                />

                { (index % 2 === 0 || Number(room.discountPercent) > 0) && (
                    <span className = 'absolute left-3 top-3 rounded-full border border-white/70 bg-white/95 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#0F766E] shadow-sm backdrop-blur'>
                        { Number(room.discountPercent) > 0 ? `${ room.discountPercent }% OFF` : 'Best Value' }
                    </span>
                )}

                <button
                    type = 'button'
                    onClick = { handleWishlist }
                    aria-label = { isSaved ? 'Remove from saved rooms' : 'Save room' }
                    className = {`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur transition ${
                        isSaved
                            ? 'bg-[#0F766E] text-white'
                            : 'bg-white/90 text-[#64748B] hover:bg-white hover:text-[#0F766E]'
                    }`}
                >
                    <Heart size = { 15 } fill = { isSaved ? 'currentColor' : 'none' } />
                </button>

                <span className = 'absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#B45309] shadow-sm'>
                    <Star size = { 13 } fill = '#F59E0B' stroke = '#F59E0B' />
                    4.9
                </span>
            </div>

            {/* Room Details */}
            <div className = 'flex flex-1 flex-col p-4'>
                <div className = 'flex items-start justify-between gap-2'>
                    <p className = 'min-w-0 font-mali text-lg font-semibold text-[#0F172A] transition-colors group-hover:text-[#0F766E]'>
                        { room.roomType }
                    </p>
                </div>

                <div className = 'mt-1.5 flex items-start gap-1.5 text-xs leading-5 text-[#64748B]'>
                    <img src = { assets.locationIcon } alt = 'location-icon' className = 'mt-0.5 h-3.5 w-3.5 shrink-0' />
                    <span className = 'line-clamp-1'>{ room.hotel?.address || 'Chiang Mai Old City' }</span>
                </div>

                <div className = 'mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#475569]'>
                    <span className = 'inline-flex items-center gap-1 rounded-md bg-[#F3F7F6] px-2 py-1'>
                        <Users size = { 12 } className = 'text-[#0F766E]' /> { room.maxGuests || 4 } Guests
                    </span>
                    <span className = 'inline-flex items-center gap-1 rounded-md bg-[#F3F7F6] px-2 py-1'>
                        <Maximize2 size = { 12 } className = 'text-[#0F766E]' /> { room.sizeSqm || 32 } m²
                    </span>
                </div>

                <div className = 'mt-auto flex items-center justify-between gap-2 border-t border-[#E2ECE9] pt-4'>
                    <p className = 'text-sm text-[#64748B]'>
                        <span className = 'font-mali text-xl font-semibold text-[#0F766E]'>
                            { currency } { Number(room.pricePerNight || 0).toLocaleString() }
                        </span>
                        <span className = 'ml-1 text-xs'>/ Night</span>
                    </p>

                    <button
                        type = 'button'
                        onClick = { handleBookClick }
                        className = 'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#115E59]'
                    >
                        <CalendarCheck2 size = { 14 } />
                        Book Now
                    </button>
                </div>
            </div>
        </Link>
    )
}

export default HotelCard
