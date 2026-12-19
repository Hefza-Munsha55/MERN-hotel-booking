import React from 'react'
import HotelCard from './HotelCard'
import Title from './Title'
import { useAppContext } from '../context/AppContext'
import { ArrowRight, Sparkles } from 'lucide-react'

const FeaturedDestination = () => {

    const { rooms, navigate } = useAppContext()

    return rooms.length > 0 && (
        <section className = 'bg-[#F3F7F6] px-6 py-20 md:px-16 md:py-24 lg:px-24 xl:px-32'>
            <div className = 'mx-auto flex max-w-7xl flex-col items-center'>

                <div className = 'mb-3 inline-flex items-center gap-2 rounded-full border border-[#99D5CB] bg-[#DCF2EE] px-4 py-2 text-xs font-semibold tracking-[0.18em] text-[#0F766E] shadow-sm'>
                    <Sparkles size = {15} />
                    A PLACE TO STAY
                </div>

                <div className = '[&_h1]:!text-[#0F172A] [&_h2]:!text-[#0F172A] [&_p]:!text-[#475569]'>
                    <Title title = 'Our Recommended Rooms' subTitle = 'Explore our top-rated rooms and sign in to reserve your stay' />
                </div>

                <div className = 'mt-10 grid w-full max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'>
                    { rooms.slice(0, 8).map((room, index) => (
                        <HotelCard key = {room._id} room = {room} index = {index}/>
                    ))}
                </div>

                <button onClick = {() => { navigate('/rooms'); scrollTo(0, 0) }} className = 'group mt-12 inline-flex items-center gap-3 rounded-full border border-[#CBD5E1] bg-white px-7 py-3 text-sm font-semibold text-[#0F766E] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#0F766E] hover:text-white hover:shadow-md cursor-pointer'>
                    View All Rooms
                    <ArrowRight size = {17} className = 'transition-transform group-hover:translate-x-1' />
                </button>
            </div>
        </section>
    )
}

export default FeaturedDestination
