import React, { useState } from 'react'
import { Building2, ShieldCheck, Sparkles, MapPin } from 'lucide-react'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import LocalizedDatePicker from './LocalizedDatePicker'
import toast from 'react-hot-toast'

const getTodayDate = () => {
    const today = new Date()
    return `${ today.getFullYear() }-${ String(today.getMonth() + 1).padStart(2, '0') }-${ String(today.getDate()).padStart(2, '0') }`
}

const getNextDate = (date) => {
    const nextDate = new Date(`${ date }T00:00:00`)
    nextDate.setDate(nextDate.getDate() + 1)
    return `${ nextDate.getFullYear() }-${ String(nextDate.getMonth() + 1).padStart(2, '0') }-${ String(nextDate.getDate()).padStart(2, '0') }`
}

const Hero = () => {
    const { navigate, getToken, user, axios, setSearchedCities, language } = useAppContext()

    const [ destination, setDestination ] = useState('Chiang Mai')
    const [ checkInDate, setCheckInDate ] = useState('')
    const [ checkOutDate, setCheckOutDate ] = useState('')
    const [ adults, setAdults ] = useState(2)
    const [ children, setChildren ] = useState(0)

    const onSearch = async (e) => {
        e.preventDefault()

        if (checkInDate && (!checkOutDate || checkOutDate <= checkInDate)) {
            toast.error('Please choose a valid check-out date')
            return
        }

        const params = new URLSearchParams()
        if (destination.trim()) params.set('destination', destination.trim())
        if (checkInDate && checkOutDate) {
            params.set('checkIn', checkInDate)
            params.set('checkOut', checkOutDate)
        }
        params.set('adults', String(Math.max(1, Number(adults) || 1)))
        params.set('children', String(Math.max(0, Number(children) || 0)))

        navigate(`/rooms?${ params.toString() }`)

        if (user && destination.trim()) {
            try {
                const token = await getToken()
                if (token) {
                    await axios.post(
                        '/api/user/store-recent-search',
                        { recentSearchedCity: destination.trim() },
                        { headers: { Authorization: `Bearer ${ token }` } }
                    )
                }
            } catch {
                // non-blocking
            }

            setSearchedCities((prevSearchedCities) => {
                const filtered = prevSearchedCities.filter((item) => item.toLowerCase() !== destination.trim().toLowerCase())
                return [ ...filtered, destination.trim() ].slice(-3)
            })
        }
    }

    return (
        <div className = 'relative flex min-h-screen flex-col items-start justify-center bg-[url("/src/assets/backgroundImage.png")] bg-cover bg-center bg-no-repeat px-6 py-28 font-mali text-black md:px-16 lg:px-24 xl:px-32'>
            <div className = 'pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FAF7F2]/80 via-[#FAF7F2]/45 to-transparent' />

            <div className = 'relative z-10 w-full max-w-6xl'>
                <div className = 'mt-8 inline-flex items-center gap-2 rounded-full border border-[#D8B9A5] bg-[#EAD8CA]/95 px-4 py-2 text-xs font-semibold tracking-[0.18em] text-[#A65F46] shadow-sm backdrop-blur'>
                    <Building2 size = { 15 } />
                    A WARM WELCOME IN THE OLD CITY
                </div>

                <h1 className = 'mt-4 max-w-2xl font-mali text-3xl leading-tight font-semibold text-[#3C2E27] md:text-5xl lg:text-[56px]'>
                    Discover Your Perfect Chiang Mai Stay
                </h1>

                <p className = 'mt-3 max-w-xl font-mali text-sm leading-7 text-[#55443B] md:text-base'>
                    Bupatara Chiangmai places you steps away from historic temples, artisanal cafés, and Sunday Walking Street — reserve boutique rooms with instant confirmation.
                </p>

                <div className = 'mt-4 flex flex-wrap gap-3 text-xs font-medium text-[#55443B]'>
                    <span className = 'inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 shadow-xs backdrop-blur'>
                        <ShieldCheck size = { 14 } className = 'text-[#27834A]' /> Instant Booking
                    </span>
                    <span className = 'inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 shadow-xs backdrop-blur'>
                        <Sparkles size = { 14 } className = 'text-[#A96F58]' /> Pay At Hotel Available
                    </span>
                    <span className = 'inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 shadow-xs backdrop-blur'>
                        <MapPin size = { 14 } className = 'text-[#A96F58]' /> Phra Sing, Old City
                    </span>
                </div>

                <form
                    onSubmit = { onSearch }
                    className = 'mt-8 grid w-full grid-cols-1 items-end gap-4 rounded-2xl border border-[#B8C2CC] bg-white/95 p-5 shadow-xl shadow-[#55443B]/10 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-[1.1fr_1.1fr_1.1fr_0.6fr_0.6fr_0.9fr]'
                >
                    {/* Destination */}
                    <div>
                        <label htmlFor = 'destinationInput' className = 'mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#55443B]'>
                            <MapPin size = { 14 } className = 'text-[#A96F58]' /> Destination
                        </label>
                        <input
                            value = { destination }
                            onChange = { (e) => setDestination(e.target.value) }
                            id = 'destinationInput'
                            type = 'text'
                            placeholder = 'Chiang Mai or Bupatara'
                            className = 'h-12 w-full rounded-lg border border-[#B8C2CC] bg-white px-3 text-sm text-[#55443B] outline-none focus:border-[#A96F58]'
                        />
                    </div>

                    {/* Check In */}
                    <div>
                        <label htmlFor = 'heroCheckIn' className = 'mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#55443B]'>
                            <img src = { assets.calenderIcon } alt = '' className = 'h-3.5' /> Check In
                        </label>
                        <LocalizedDatePicker
                            id = 'heroCheckIn'
                            value = { checkInDate }
                            onChange = { (date) => {
                                setCheckInDate(date)
                                if (checkOutDate && checkOutDate <= date) {
                                    setCheckOutDate('')
                                }
                            }}
                            minDate = { getTodayDate() }
                            language = { language }
                        />
                    </div>

                    {/* Check Out */}
                    <div>
                        <label htmlFor = 'heroCheckOut' className = 'mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#55443B]'>
                            <img src = { assets.calenderIcon } alt = '' className = 'h-3.5' /> Check Out
                        </label>
                        <LocalizedDatePicker
                            id = 'heroCheckOut'
                            value = { checkOutDate }
                            onChange = { setCheckOutDate }
                            minDate = { checkInDate ? getNextDate(checkInDate) : getTodayDate() }
                            disabled = { !checkInDate }
                            language = { language }
                        />
                    </div>

                    {/* Adults */}
                    <div>
                        <label htmlFor = 'heroAdults' className = 'mb-1.5 block text-xs font-semibold text-[#55443B]'>
                            Adults
                        </label>
                        <input
                            min = { 1 }
                            max = { 6 }
                            id = 'heroAdults'
                            type = 'number'
                            value = { adults }
                            onChange = { (e) => setAdults(Math.max(1, Number(e.target.value) || 1)) }
                            className = 'h-12 w-full rounded-lg border border-[#B8C2CC] bg-white px-3 text-sm text-[#55443B] outline-none focus:border-[#A96F58]'
                        />
                    </div>

                    {/* Children */}
                    <div>
                        <label htmlFor = 'heroChildren' className = 'mb-1.5 block text-xs font-semibold text-[#55443B]'>
                            Children
                        </label>
                        <input
                            min = { 0 }
                            max = { 4 }
                            id = 'heroChildren'
                            type = 'number'
                            value = { children }
                            onChange = { (e) => setChildren(Math.max(0, Number(e.target.value) || 0)) }
                            className = 'h-12 w-full rounded-lg border border-[#B8C2CC] bg-white px-3 text-sm text-[#55443B] outline-none focus:border-[#A96F58]'
                        />
                    </div>

                    <button
                        type = 'submit'
                        className = 'flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#A96F58] px-4 text-sm font-semibold text-white shadow-md transition hover:bg-[#8F5946] active:scale-[0.99]'
                    >
                        <img src = { assets.searchIcon } alt = 'searchIcon' className = 'h-5 brightness-0 invert' />
                        <span>Search Rooms</span>
                    </button>
                </form>
            </div>
        </div>
    )
}

export default Hero
