import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'
import toast from 'react-hot-toast'

const Footer = () => {
    const [ email, setEmail ] = useState('')

    const handleSubscribe = (e) => {
        e.preventDefault()
        const trimmed = email.trim()
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            toast.error('Please enter a valid email address')
            return
        }
        toast.success('Thanks for subscribing to Bupatara updates!')
        setEmail('')
    }

    return (
        <footer className = 'mt-16 border-t border-[#D4E2DF] bg-[#E8F0EE] text-[#475569] md:mt-24'>
            <div className = 'mx-auto max-w-[1440px] px-6 pt-12 pb-6 md:px-16 md:pt-14 lg:px-24 xl:px-32'>

                <div className = 'grid grid-cols-1 gap-10 sm:grid-cols-2 xl:grid-cols-[1.45fr_0.75fr_0.9fr_1.25fr] xl:gap-12'>

                    {/* HOTEL INFORMATION */}
                    <div className = 'max-w-sm'>
                        <img src = { assets.logo } alt = 'Bupatara Chiangmai' className = 'mb-4 h-8 object-contain opacity-90 md:h-9' />

                        <p className = 'text-sm leading-7 text-[#475569]'>
                            Bupatara Chiangmai is located in Chiang Mai's Old City, near Chiang Mai Gate, Wat Chedi Luang, and local walking streets. Review your room details and booking conditions before arrival.
                        </p>

                        <div className = 'mt-5 flex items-center gap-2.5'>
                            <div className = 'flex h-10 w-10 items-center justify-center rounded-full border border-[#D4E2DF] bg-[#F3F7F6] transition-colors hover:bg-[#DCF2EE]'>
                                <img src = { assets.instagramIcon } alt = 'Instagram' className = 'w-5' />
                            </div>

                            <div className = 'flex h-10 w-10 items-center justify-center rounded-full border border-[#D4E2DF] bg-[#F3F7F6] transition-colors hover:bg-[#DCF2EE]'>
                                <img src = { assets.facebookIcon } alt = 'Facebook' className = 'w-5' />
                            </div>

                            <div className = 'flex h-10 w-10 items-center justify-center rounded-full border border-[#D4E2DF] bg-[#F3F7F6] transition-colors hover:bg-[#DCF2EE]'>
                                <img src = { assets.gmailIcon } alt = 'Email' className = 'w-5' />
                            </div>

                            <div className = 'flex h-10 w-10 items-center justify-center rounded-full border border-[#D4E2DF] bg-[#F3F7F6] transition-colors hover:bg-[#DCF2EE]'>
                                <img src = { assets.phoneCallIcon } alt = 'Telephone' className = 'w-5' />
                            </div>
                        </div>
                    </div>

                    {/* COMPANY */}
                    <div className = 'pt-1'>
                        <p className = 'font-mali text-sm font-semibold tracking-[0.15em] text-[#0F172A]'>
                            COMPANY
                        </p>

                        <div className = 'mt-3 mb-5 h-0.5 w-8 rounded-full bg-[#0F766E]' />

                        <ul className = 'flex flex-col gap-3 text-sm'>
                            <li><Link to = '/about' className = 'transition-colors hover:text-[#0F766E]'>About Us</Link></li>
                            <li><Link to = '/rooms' className = 'transition-colors hover:text-[#0F766E]'>Rooms</Link></li>
                            <li><Link to = '/offers' className = 'transition-colors hover:text-[#0F766E]'>Offers</Link></li>
                            <li><Link to = '/gallery' className = 'transition-colors hover:text-[#0F766E]'>Gallery</Link></li>
                            <li><Link to = '/' className = 'transition-colors hover:text-[#0F766E]'>Home</Link></li>
                        </ul>
                    </div>

                    {/* SUPPORT */}
                    <div className = 'pt-1'>
                        <p className = 'font-mali text-sm font-semibold tracking-[0.15em] text-[#0F172A]'>
                            SUPPORT
                        </p>

                        <div className = 'mt-3 mb-5 h-0.5 w-8 rounded-full bg-[#0F766E]' />

                        <ul className = 'flex flex-col gap-3 text-sm'>
                            <li><Link to = '/my-bookings' className = 'transition-colors hover:text-[#0F766E]'>My Bookings</Link></li>
                            <li><Link to = '/rooms' className = 'transition-colors hover:text-[#0F766E]'>Room Information</Link></li>
                            <li><Link to = '/my-bookings' className = 'transition-colors hover:text-[#0F766E]'>Booking Details</Link></li>
                            <li><a href = '/#contact' className = 'transition-colors hover:text-[#0F766E]'>Contact &amp; Directions</a></li>
                            <li><Link to = '/about' className = 'transition-colors hover:text-[#0F766E]'>About the Hotel</Link></li>
                        </ul>
                    </div>

                    {/* NEWSLETTER */}
                    <div className = 'pt-1'>
                        <p className = 'font-mali text-sm font-semibold tracking-[0.15em] text-[#0F172A]'>
                            STAY UPDATED
                        </p>

                        <div className = 'mt-3 mb-5 h-0.5 w-8 rounded-full bg-[#0F766E]' />

                        <p className = 'text-sm leading-7 text-[#475569]'>
                            Subscribe to our newsletter for inspiration and exclusive offers.
                        </p>

                        <form onSubmit = { handleSubscribe } className = 'mt-5 flex max-w-sm items-center rounded-xl border border-[#D4E2DF] bg-[#F3F7F6] p-1.5 shadow-sm'>
                            <input
                                type = 'email'
                                value = { email }
                                onChange = { (e) => setEmail(e.target.value) }
                                className = 'h-10 min-w-0 flex-1 bg-transparent px-3 text-sm text-[#0F172A] outline-none placeholder:text-[#64748B]'
                                placeholder = 'Your email'
                            />

                            <button type = 'submit' className = 'flex h-10 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#0F766E] transition-colors hover:bg-[#115E59]'>
                                <img src = { assets.arrowIcon } alt = 'Subscribe' className = 'w-3.5 brightness-0 invert' />
                            </button>
                        </form>
                    </div>

                </div>

                {/* BOTTOM FOOTER */}
                <div className = 'mt-12 border-t border-[#D4E2DF] pt-5'>
                    <div className = 'flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left'>
                        <p className = 'text-xs text-[#64748B]'>
                            © { new Date().getFullYear() } Bupatara. All rights reserved.
                        </p>

                        <ul className = 'flex items-center gap-5 text-xs'>
                            <li><a href = '#' className = 'transition-colors hover:text-[#0F766E]'>Privacy</a></li>
                            <li><a href = '#' className = 'transition-colors hover:text-[#0F766E]'>Terms</a></li>
                            <li><a href = '#' className = 'transition-colors hover:text-[#0F766E]'>Sitemap</a></li>
                        </ul>
                    </div>
                </div>

            </div>
        </footer>
    )
}

export default Footer