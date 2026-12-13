import React from 'react'
import Title from './Title'
import { testimonials } from '../assets/assets'
import StarRating from './StarRating'
import { MessagesSquare, Quote } from 'lucide-react'

const Testimonial = () => {
    return (
        <section className = 'bg-[#F3F7F6] px-6 py-20 md:px-16 md:py-24 lg:px-24 xl:px-32'>
            <div className = 'mx-auto flex max-w-7xl flex-col items-center'>

                <div className = 'mb-3 inline-flex items-center gap-2 rounded-full border border-[#99D5CB] bg-[#DCF2EE] px-4 py-2 text-xs font-semibold tracking-[0.18em] text-[#0F766E] shadow-sm'>
                    <MessagesSquare size = {15} />
                    GUEST EXPERIENCES
                </div>

                <div className = '[&_h1]:!text-[#0F172A] [&_h2]:!text-[#0F172A] [&_p]:!text-[#475569]'>
                    <Title
                        title = 'Guest Stories'
                        subTitle = 'Thoughtful details, a welcoming atmosphere, and time well spent can make every visit to Chiang Mai memorable.'
                    />
                </div>

                <div className = 'mt-12 grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
                    { testimonials.map((testimonial) => (
                        <article key = { testimonial.id } className = 'group relative flex h-full flex-col rounded-[22px] border border-[#D4E2DF] bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#0F766E]/10 md:p-7'>

                            <Quote size = {30} strokeWidth = {1.5} className = 'mb-5 text-[#14B8A6]' />

                            <div className = 'flex items-center gap-3'>
                                <img className = 'h-12 w-12 rounded-full border-2 border-[#DCF2EE] object-cover' src = { testimonial.image } alt = { testimonial.name } />

                                <div className = 'min-w-0'>
                                    <p className = 'truncate font-mali text-lg font-semibold text-[#0F172A]'>
                                        { testimonial.name }
                                    </p>
                                    <p className = 'truncate text-xs text-[#64748B]'>
                                        { testimonial.address }
                                    </p>
                                </div>
                            </div>

                            <div className = 'mt-5 flex items-center gap-1'>
                                <StarRating />
                            </div>

                            <p className = 'mt-4 flex-1 text-sm leading-7 text-[#475569]'>
                                "{ testimonial.review }"
                            </p>

                            <div className = 'mt-6 border-t border-[#D4E2DF] pt-4'>
                                <span className = 'text-xs font-medium tracking-wide text-[#0F766E]'>
                                    GUEST STORY
                                </span>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default Testimonial