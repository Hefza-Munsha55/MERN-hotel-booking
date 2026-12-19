import React from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../../assets/assets'
import { useAppContext } from '../../context/AppContext'

const Navbar = () => {
    const { user, logout } = useAppContext()
    return (
        <header className='sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-[#e8ded1] bg-[#fffdfa]/95 px-4 py-3 shadow-sm backdrop-blur-md sm:px-6 lg:px-8'>
            <Link to='/' className='flex min-w-0 items-center gap-3'><img src={assets.logo} alt='Hotel logo' className='h-9 max-w-[150px] object-contain' /></Link>
            <div className='flex items-center gap-3'><span className='hidden text-sm text-[#64748B] sm:block'>{user?.username}</span><button type='button' onClick={logout} className='rounded-full border border-[#e8ded1] bg-white px-4 py-2 text-sm font-medium'>Sign out</button></div>
        </header>
    )
}

export default Navbar
