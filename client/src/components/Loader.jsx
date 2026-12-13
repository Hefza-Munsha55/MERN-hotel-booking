import React, { useEffect } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { useAppContext } from '../context/AppContext'
import { useParams } from 'react-router-dom'

const Loader = () => {
    const { navigate } = useAppContext()
    const { nextUrl } = useParams()

    useEffect(() => {
        if (!nextUrl) return undefined

        const timer = setTimeout(() => {
            navigate(`/${nextUrl}`)
        }, 3500)

        return () => clearTimeout(timer)
    }, [ nextUrl, navigate ])

    return (
        <div className = 'flex min-h-screen flex-col items-center justify-center bg-[#F3F7F6] px-4 text-center'>
            <div className = 'w-full max-w-md rounded-3xl border border-[#CBD5E1] bg-white p-8 shadow-xl'>
                <div className = 'mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E4F3E8] text-[#15803D]'>
                    <CheckCircle2 size = { 34 } />
                </div>

                <h2 className = 'mt-5 font-mali text-2xl font-semibold text-[#0F172A]'>
                    Confirming Your Payment
                </h2>

                <p className = 'mt-2 text-sm text-[#475569]'>
                    Thank you! We are finalizing your reservation and taking you to your bookings...
                </p>

                <div className = 'mx-auto mt-6 h-10 w-10 animate-spin rounded-full border-4 border-[#D4E2DF] border-t-[#0F766E]' />
            </div>
        </div>
    )
}

export default Loader
