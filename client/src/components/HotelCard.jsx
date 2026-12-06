import React from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import { ArrowUpRight, Heart, Star, Users, Maximize2 } from 'lucide-react'

const HotelCard = ({ room, index }) => {
    const { currency, favoriteRoomIds, toggleFavorite } = useAppContext()
    const isSaved = favoriteRoomIds.includes(room._id)

    const handleWishlist = (event) => {
        event.preventDefault()
        event.stopPropagation()
        toggleFavorite(room._id)
    }

    return (
        <Link
            to = { '/rooms/' + room._id }
            onClick = { () => scrollTo(0, 0) }
            className = 'group relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E8DDD3] bg-white text-[#75665D] shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#725747]/10'
        >
            {/* Room Image */}
            <div className = 'relative flex h-52 items-center justify-center overflow-hidden bg-[#F5F0EA]'>
                <img
                    src = { room.images?.[0] || assets.regImage }
                    alt = { room.roomType }
                    className = 'h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]'
                />

                { (index % 2 === 0 || Number(room.discountPercent) > 0) && (
                    <span className = 'absolute left-3 top-3 rounded-full border border-white/70 bg-[#FFFDFA]/95 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#A65F46] shadow-sm backdrop-blur'>
                        { Number(room.discountPercent) > 0 ? `${ room.discountPercent }% OFF` : 'Best Value' }
                    </span>
                )}

                <button
                    type = 'button'
                    onClick = { handleWishlist }
                    aria-label = { isSaved ? 'Remove from saved rooms' : 'Save room' }
                    className = {`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur transition ${
                        isSaved
                            ? 'bg-[#A96F58] text-white'
                            : 'bg-white/90 text-[#8C7A70] hover:bg-white hover:text-[#A96F58]'
                    }`}
                >
                    <Heart size = { 15 } fill = { isSaved ? 'currentColor' : 'none' } />
                </button>

                <span className = 'absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#9A713B] shadow-sm'>
                    <Star size = { 13 } fill = '#E3B55B' stroke = '#E3B55B' />
                    4.9
                </span>
            </div>

            {/* Room Details */}
            <div className = 'flex flex-1 flex-col p-4'>
                <div className = 'flex items-start justify-between gap-2'>
                    <p className = 'min-w-0 font-mali text-lg font-semibold text-[#51443D] transition-colors group-hover:text-[#A65F46]'>
                        { room.roomType }
                    </p>
                </div>

                <div className = 'mt-1.5 flex items-start gap-1.5 text-xs leading-5 text-[#918077]'>
                    <img src = { assets.locationIcon } alt = 'location-icon' className = 'mt-0.5 h-3.5 w-3.5 shrink-0' />
                    <span className = 'line-clamp-1'>{ room.hotel?.address || 'Chiang Mai Old City' }</span>
                </div>

                <div className = 'mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#8C7A70]'>
                    <span className = 'inline-flex items-center gap-1 rounded-md bg-[#FAF7F2] px-2 py-1'>
                        <Users size = { 12 } /> { room.maxGuests || 4 } Guests
                    </span>
                    <span className = 'inline-flex items-center gap-1 rounded-md bg-[#FAF7F2] px-2 py-1'>
                        <Maximize2 size = { 12 } /> { room.sizeSqm || 32 } m²
                    </span>
                </div>

                <div className = 'mt-auto flex items-center justify-between gap-2 border-t border-[#F0E5DC] pt-4'>
                    <p className = 'text-sm text-[#918077]'>
                        <span className = 'font-mali text-xl font-semibold text-[#A65F46]'>
                            { currency } { Number(room.pricePerNight || 0).toLocaleString() }
                        </span>
                        <span className = 'ml-1 text-xs'>/ Night</span>
                    </p>

                    <span className = 'inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F8EEE7] px-3 py-2 text-xs font-semibold text-[#A65F46] transition group-hover:bg-[#B96F4D] group-hover:text-white'>
                        Book Now
                        <ArrowUpRight size = { 14 } />
                    </span>
                </div>
            </div>
        </Link>
    )
}

export default HotelCard
