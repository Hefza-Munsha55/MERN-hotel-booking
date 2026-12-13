import React, { useState } from 'react'
import { assets } from '../assets/assets'
import Title from './Title'
import toast from 'react-hot-toast'

const NewsLetter = () => {
    const [ email, setEmail ] = useState('')

    const handleSubscribe = (e) => {
        e.preventDefault()
        const trimmed = email.trim()
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            toast.error('Please enter a valid email address')
            return
        }
        toast.success('Subscribed! Welcome to Bupatara Chiangmai updates.')
        setEmail('')
    }

    return (
        <section className = 'bg-[#F3F7F6] px-4 py-12 md:px-8 md:py-16'>
            <div className = 'mx-auto my-8 flex w-full max-w-5xl flex-col items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B2528] via-[#0F3C3D] to-[#0F766E] px-5 py-12 text-white shadow-xl shadow-[#0F766E]/15 md:py-16 md:px-10'>

                <div className = 'mb-5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-[0.15em] text-teal-100'>
                    STAY CONNECTED
                </div>

                <div className = 'w-full [&_p]:!text-teal-100/80'>
                    <Title title = 'Subscribe to Our Newsletter' subTitle = "Receive occasional updates about Chiang Mai travel ideas, nearby attractions, and booking announcements for Bupatara Chiangmai." />
                </div>

                <form onSubmit = { handleSubscribe } className = 'mt-8 flex w-full max-w-xl flex-col items-center justify-center gap-3 sm:flex-row'>
                    <input
                        type = 'email'
                        value = { email }
                        onChange = { (e) => setEmail(e.target.value) }
                        className = 'w-full min-w-0 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm text-white outline-none transition placeholder:text-teal-100/60 focus:border-white/60 focus:bg-white/15'
                        placeholder = 'Enter your email'
                    />

                    <button
                        type = 'submit'
                        className = 'group flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-7 py-3 text-sm font-semibold text-[#0F172A] transition-all hover:bg-[#D97706] hover:text-white active:scale-95 sm:w-auto'
                    >
                        Subscribe
                        <img src = { assets.arrowIcon } alt = 'arrow-icon' className = 'w-3.5 transition-all group-hover:translate-x-1' />
                    </button>
                </form>

                <p className = 'mt-6 text-center text-xs leading-6 text-teal-100/70'>
                    By subscribing, you agree to our Privacy Policy and consent to receive updates.
                </p>
            </div>
        </section>
    )
}

export default NewsLetter
