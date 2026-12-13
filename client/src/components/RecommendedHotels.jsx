import React, { useMemo } from 'react'
import HotelCard from './HotelCard'
import Title from './Title'
import { useAppContext } from '../context/AppContext'

const RecommendedHotels = () => {
    const { rooms, searchedCities } = useAppContext()

    const recommended = useMemo(() => {
        if (!searchedCities?.length) return []
        const lowered = searchedCities.map((city) => String(city).toLowerCase())
        return rooms.filter((room) => {
            const city = String(room.hotel?.city || '').toLowerCase()
            const hotelName = String(room.hotel?.name || '').toLowerCase()
            return lowered.some((query) => city.includes(query) || hotelName.includes(query))
        })
    }, [ rooms, searchedCities ])

    return recommended.length > 0 && (
        <div className = 'flex flex-col items-center bg-[#F3F7F6] px-6 py-20 md:px-16 lg:px-24'>
            <Title title = 'Recommended For You' subTitle = 'Handpicked rooms matching your recent searches' />

            <div className = 'mt-10 grid w-full max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'>
                { recommended.slice(0, 4).map((room, index) => (
                    <HotelCard key = { room._id } room = { room } index = { index } />
                ))}
            </div>
        </div>
    )
}

export default RecommendedHotels
