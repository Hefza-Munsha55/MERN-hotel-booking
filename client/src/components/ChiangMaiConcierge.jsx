import React, { useMemo, useState } from 'react'
import { Compass, MessageCircleHeart, Sparkles, X, MapPin, Clock, ArrowRight } from 'lucide-react'
import { useAppContext } from '../context/AppContext'

const oldCitySpots = [
    { name: 'Wat Phra Singh', walk: '4 min walk', tip: 'Visit at 7:00 AM for peaceful golden morning light and quiet temple grounds.' },
    { name: 'Sunday Walking Street', walk: '5 min walk', tip: 'Runs every Sunday 5:00 PM – 10:30 PM along Ratchadamnoen Road.' },
    { name: 'Wat Chedi Luang', walk: '8 min walk', tip: 'Stay until dusk when the ancient brick chedi glows under warm spotlights.' },
    { name: 'Chiang Mai Gate Night Market', walk: '6 min walk', tip: 'Best spot for authentic Khao Soi, mango sticky rice, and fresh fruit shakes.' },
]

const stayFaqs = [
    { q: 'What are Check-In & Check-Out times?', a: 'Check-in starts at 2:00 PM; check-out is until 12:00 PM. Early check-in is accommodated when rooms are ready.' },
    { q: 'Can I book now and pay at the hotel?', a: 'Yes! Choose "Pay At Hotel" during confirmation to hold your room without immediate card payment.' },
    { q: 'How far is Chiang Mai Airport (CNX)?', a: 'Only 12–15 minutes by taxi or Grab (~150 THB) from Bupatara Chiangmai in Phra Sing.' },
]

const ChiangMaiConcierge = () => {
    const { rooms, currency, navigate } = useAppContext()
    const [ isOpen, setIsOpen ] = useState(false)
    const [ activeTab, setActiveTab ] = useState('matcher')
    const [ guestCount, setGuestCount ] = useState(2)
    const [ maxBudget, setMaxBudget ] = useState(4000)
    const [ vibe, setVibe ] = useState('all')

    const matchedRooms = useMemo(() => {
        return rooms
            .filter((room) => {
                const fitsGuests = Number(room.maxGuests || 4) >= guestCount
                const fitsBudget = Number(room.pricePerNight || 0) <= maxBudget
                const amenities = (room.amenities || []).map((a) => a.toLowerCase())
                const fitsVibe = vibe === 'all' ||
                    (vibe === 'pool' && amenities.some((a) => a.includes('pool'))) ||
                    (vibe === 'mountain' && amenities.some((a) => a.includes('mountain'))) ||
                    (vibe === 'garden' && amenities.some((a) => a.includes('garden')))
                return fitsGuests && fitsBudget && fitsVibe
            })
            .slice(0, 3)
    }, [ rooms, guestCount, maxBudget, vibe ])

    return (
        <div className = 'no-print fixed bottom-5 right-5 z-40'>
            { isOpen && (
                <div className = 'mb-3 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-[#B8C2CC] bg-[#FFFDFA] shadow-2xl'>
                    <div className = 'flex items-center justify-between bg-gradient-to-r from-[#493832] via-[#76564b] to-[#a27560] px-5 py-4 text-white'>
                        <div className = 'flex items-center gap-2.5'>
                            <Sparkles size = { 18 } />
                            <div>
                                <p className = 'font-mali text-sm font-semibold'>Bupatara Concierge</p>
                                <p className = 'text-[11px] text-white/75'>Room Matcher & Old City Guide</p>
                            </div>
                        </div>
                        <button
                            type = 'button'
                            onClick = { () => setIsOpen(false) }
                            className = 'rounded-full bg-white/15 p-1.5 hover:bg-white/25'
                            aria-label = 'Close concierge'
                        >
                            <X size = { 16 } />
                        </button>
                    </div>

                    {/* Tabs */}
                    <div className = 'flex border-b border-[#E7DAD0] bg-[#FAF7F2] px-3 pt-2 text-xs font-semibold'>
                        {[
                            { id: 'matcher', label: 'Room Matcher' },
                            { id: 'guide', label: 'Old City Walk' },
                            { id: 'faq', label: 'Stay Info' },
                        ].map((tab) => (
                            <button
                                key = { tab.id }
                                type = 'button'
                                onClick = { () => setActiveTab(tab.id) }
                                className = {`flex-1 rounded-t-xl px-2 py-2.5 transition ${
                                    activeTab === tab.id
                                        ? 'bg-[#FFFDFA] text-[#A96F58] shadow-xs'
                                        : 'text-[#8C7A70] hover:text-[#55443B]'
                                }`}
                            >
                                { tab.label }
                            </button>
                        ))}
                    </div>

                    <div className = 'max-h-[380px] overflow-y-auto p-4'>
                        { activeTab === 'matcher' && (
                            <div className = 'space-y-4'>
                                <div className = 'grid grid-cols-2 gap-3 text-xs'>
                                    <div>
                                        <label className = 'mb-1 block font-semibold text-[#55443B]'>Guests</label>
                                        <select
                                            value = { guestCount }
                                            onChange = { (e) => setGuestCount(Number(e.target.value)) }
                                            className = 'w-full rounded-xl border border-[#B8C2CC] bg-white px-2.5 py-2 text-[#55443B]'
                                        >
                                            {[ 1, 2, 3, 4, 5 ].map((num) => (
                                                <option key = { num } value = { num }>{ num } { num === 1 ? 'Guest' : 'Guests' }</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className = 'mb-1 block font-semibold text-[#55443B]'>Max / Night</label>
                                        <select
                                            value = { maxBudget }
                                            onChange = { (e) => setMaxBudget(Number(e.target.value)) }
                                            className = 'w-full rounded-xl border border-[#B8C2CC] bg-white px-2.5 py-2 text-[#55443B]'
                                        >
                                            <option value = { 2500 }>Up to { currency }2,500</option>
                                            <option value = { 4000 }>Up to { currency }4,000</option>
                                            <option value = { 5500 }>Up to { currency }5,500</option>
                                            <option value = { 15000 }>Any Budget</option>
                                        </select>
                                    </div>
                                </div>

                                <div className = 'flex flex-wrap gap-1.5 text-[11px]'>
                                    {[
                                        { id: 'all', label: 'Any Vibe' },
                                        { id: 'pool', label: 'Poolside' },
                                        { id: 'mountain', label: 'Mountain View' },
                                        { id: 'garden', label: 'Garden' },
                                    ].map((option) => (
                                        <button
                                            key = { option.id }
                                            type = 'button'
                                            onClick = { () => setVibe(option.id) }
                                            className = {`rounded-full border px-3 py-1 font-semibold transition ${
                                                vibe === option.id
                                                    ? 'border-[#A96F58] bg-[#A96F58] text-white'
                                                    : 'border-[#E7DAD0] bg-[#FAF7F2] text-[#55443B]'
                                            }`}
                                        >
                                            { option.label }
                                        </button>
                                    ))}
                                </div>

                                <div className = 'space-y-2.5'>
                                    { matchedRooms.length ? matchedRooms.map((room) => (
                                        <div
                                            key = { room._id }
                                            className = 'flex items-center justify-between gap-3 rounded-2xl border border-[#E7DAD0] bg-[#FAF7F2] p-2.5'
                                        >
                                            <div className = 'flex min-w-0 items-center gap-2.5'>
                                                <img
                                                    src = { room.images?.[0] }
                                                    alt = { room.roomType }
                                                    className = 'h-12 w-14 shrink-0 rounded-xl object-cover'
                                                />
                                                <div className = 'min-w-0'>
                                                    <p className = 'truncate font-mali text-xs font-semibold text-[#55443B]'>{ room.roomType }</p>
                                                    <p className = 'text-[11px] font-semibold text-[#A96F58]'>
                                                        { currency } { Number(room.pricePerNight).toLocaleString() } / night
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                type = 'button'
                                                onClick = { () => {
                                                    setIsOpen(false)
                                                    navigate(`/rooms/${ room._id }`)
                                                    scrollTo(0, 0)
                                                }}
                                                className = 'inline-flex shrink-0 items-center gap-1 rounded-full bg-[#A96F58] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#8F5946]'
                                            >
                                                Book <ArrowRight size = { 12 } />
                                            </button>
                                        </div>
                                    )) : (
                                        <p className = 'rounded-xl bg-[#FAF7F2] p-3 text-center text-xs text-[#8C7A70]'>
                                            Try increasing your budget or choosing "Any Vibe" to see more rooms.
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        { activeTab === 'guide' && (
                            <div className = 'space-y-3'>
                                { oldCitySpots.map((spot) => (
                                    <div key = { spot.name } className = 'rounded-2xl border border-[#E7DAD0] bg-[#FAF7F2] p-3'>
                                        <div className = 'flex items-center justify-between'>
                                            <p className = 'flex items-center gap-1.5 font-mali text-xs font-semibold text-[#55443B]'>
                                                <MapPin size = { 13 } className = 'text-[#A96F58]' /> { spot.name }
                                            </p>
                                            <span className = 'inline-flex items-center gap-1 rounded-full bg-[#EAD8CA] px-2 py-0.5 text-[10px] font-semibold text-[#A65F46]'>
                                                <Clock size = { 10 } /> { spot.walk }
                                            </span>
                                        </div>
                                        <p className = 'mt-1.5 text-[11px] leading-5 text-[#8C7A70]'>{ spot.tip }</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        { activeTab === 'faq' && (
                            <div className = 'space-y-3'>
                                { stayFaqs.map((item) => (
                                    <div key = { item.q } className = 'rounded-2xl border border-[#E7DAD0] bg-[#FAF7F2] p-3'>
                                        <p className = 'font-mali text-xs font-semibold text-[#55443B]'>{ item.q }</p>
                                        <p className = 'mt-1 text-[11px] leading-5 text-[#8C7A70]'>{ item.a }</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            <button
                type = 'button'
                onClick = { () => setIsOpen((prev) => !prev) }
                className = 'ml-auto flex items-center gap-2 rounded-full bg-gradient-to-r from-[#55443B] to-[#A96F58] px-4 py-3 text-xs font-semibold text-white shadow-xl shadow-[#55443B]/25 transition hover:scale-105 active:scale-95'
            >
                { isOpen ? <Compass size = { 18 } /> : <MessageCircleHeart size = { 18 } /> }
                <span>{ isOpen ? 'Hide Concierge' : 'Stay Concierge' }</span>
            </button>
        </div>
    )
}

export default ChiangMaiConcierge
