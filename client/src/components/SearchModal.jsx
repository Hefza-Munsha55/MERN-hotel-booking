import React, { useEffect, useMemo, useState } from 'react'
import { ArrowRight, BedDouble, Search, Sparkles, X } from 'lucide-react'
import { useAppContext } from '../context/AppContext'

const quickPages = [
    { name: 'Browse All Rooms', path: '/rooms' },
    { name: 'My Bookings', path: '/my-bookings' },
    { name: 'Exclusive Offers', path: '/offers' },
    { name: 'Photo Gallery', path: '/gallery' },
    { name: 'About Bupatara', path: '/about' },
]

const SearchModal = () => {
    const { isSearchModalOpen, setIsSearchModalOpen, rooms, navigate, currency } = useAppContext()
    const [ query, setQuery ] = useState('')

    useEffect(() => {
        const handleKeyDown = (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault()
                setIsSearchModalOpen((prev) => !prev)
            } else if (event.key === 'Escape' && isSearchModalOpen) {
                setIsSearchModalOpen(false)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [ isSearchModalOpen, setIsSearchModalOpen ])

    const matchedRooms = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return rooms.slice(0, 4)

        return rooms.filter((room) => [
            room.roomType,
            room.description,
            room.hotel?.name,
            room.hotel?.city,
            ...(room.amenities || []),
        ].some((field) => String(field || '').toLowerCase().includes(q))).slice(0, 6)
    }, [ rooms, query ])

    if (!isSearchModalOpen) return null

    const go = (path) => {
        setIsSearchModalOpen(false)
        setQuery('')
        navigate(path)
        scrollTo(0, 0)
    }

    return (
        <div
            onClick = { (e) => e.target === e.currentTarget && setIsSearchModalOpen(false) }
            className = 'fixed inset-0 z-[90] flex items-start justify-center bg-black/50 px-4 pt-24 backdrop-blur-xs'
        >
            <div className = 'w-full max-w-2xl overflow-hidden rounded-3xl border border-[#B8C2CC] bg-[#FFFDFA] shadow-2xl'>
                <div className = 'flex items-center gap-3 border-b border-[#E7DAD0] px-5 py-4'>
                    <Search size = { 18 } className = 'shrink-0 text-[#A96F58]' />
                    <input
                        autoFocus
                        type = 'text'
                        value = { query }
                        onChange = { (e) => setQuery(e.target.value) }
                        placeholder = 'Search rooms, amenities (Pool, Mountain View), or pages...'
                        className = 'w-full bg-transparent text-sm text-[#55443B] outline-none placeholder:text-[#918077]'
                    />
                    <button
                        type = 'button'
                        onClick = { () => setIsSearchModalOpen(false) }
                        className = 'rounded-full p-1.5 text-[#8C7A70] hover:bg-[#F5EEE7]'
                        aria-label = 'Close search'
                    >
                        <X size = { 18 } />
                    </button>
                </div>

                <div className = 'max-h-[65vh] overflow-y-auto p-5 space-y-5'>
                    <div>
                        <p className = 'mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#8C7A70]'>
                            <BedDouble size = { 13 } /> { query.trim() ? 'Matching Rooms' : 'Featured Rooms' }
                        </p>
                        <div className = 'space-y-2'>
                            { matchedRooms.length ? matchedRooms.map((room) => (
                                <button
                                    key = { room._id }
                                    type = 'button'
                                    onClick = { () => go(`/rooms/${ room._id }`) }
                                    className = 'flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E7DAD0] bg-[#FAF7F2] p-3 text-left transition hover:border-[#A96F58] hover:bg-[#F5EEE7]'
                                >
                                    <div className = 'flex min-w-0 items-center gap-3'>
                                        <img
                                            src = { room.images?.[0] }
                                            alt = { room.roomType }
                                            className = 'h-12 w-16 shrink-0 rounded-xl object-cover'
                                        />
                                        <div className = 'min-w-0'>
                                            <p className = 'truncate font-mali text-sm font-semibold text-[#55443B]'>{ room.roomType }</p>
                                            <p className = 'truncate text-xs text-[#8C7A70]'>
                                                { (room.amenities || []).slice(0, 3).join(' · ') }
                                            </p>
                                        </div>
                                    </div>
                                    <span className = 'shrink-0 font-mali text-sm font-semibold text-[#A96F58]'>
                                        { currency } { Number(room.pricePerNight).toLocaleString() }
                                    </span>
                                </button>
                            )) : (
                                <p className = 'py-4 text-center text-xs text-[#8C7A70]'>No rooms matched “{ query }”.</p>
                            )}
                        </div>
                    </div>

                    <div>
                        <p className = 'mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#8C7A70]'>
                            <Sparkles size = { 13 } /> Quick Navigation
                        </p>
                        <div className = 'flex flex-wrap gap-2'>
                            { quickPages.map((page) => (
                                <button
                                    key = { page.path }
                                    type = 'button'
                                    onClick = { () => go(page.path) }
                                    className = 'inline-flex items-center gap-1.5 rounded-full border border-[#E7DAD0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#55443B] transition hover:border-[#A96F58] hover:text-[#A96F58]'
                                >
                                    { page.name }
                                    <ArrowRight size = { 12 } />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SearchModal
