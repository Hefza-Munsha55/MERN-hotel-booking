import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import { Moon, Sun } from 'lucide-react'

const Navbar = () => {
    const location = useLocation()
    const [ isScrolled, setIsScrolled ] = useState(false)
    const [ isMenuOpen, setIsMenuOpen ] = useState(false)
    const { user, logout, isOwner, language, setLanguage, isDarkMode, toggleTheme, setIsSearchModalOpen, navigate } = useAppContext()
    const links = [{ name: 'Home', path: '/' }, { name: 'About Us', path: '/about' }, { name: 'Rooms', path: '/rooms' }, { name: 'Offers', path: '/offers' }, { name: 'Gallery', path: '/gallery' }]

    useEffect(() => {
        const onScroll = () => setIsScrolled(location.pathname !== '/' || window.scrollY > 10)
        onScroll()
        window.addEventListener('scroll', onScroll)
        return () => window.removeEventListener('scroll', onScroll)
    }, [location.pathname])

    const isActive = (path) => path === '/' ? location.pathname === '/' : location.pathname === path || location.pathname.startsWith(`${path}/`)
    const actionLinks = <>
        <button type='button' onClick={() => navigate(isOwner ? '/owner' : user ? '/my-bookings' : '/login')} className='rounded-full border border-[#0F766E]/35 bg-[#DCF2EE]/70 px-4 py-2 text-sm font-medium text-[#0F766E]'>{isOwner ? 'Dashboard' : 'My Bookings'}</button>
        {user ? <button type='button' onClick={logout} className='rounded-full bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white'>Sign out</button> : <button type='button' onClick={() => navigate('/login')} className='rounded-full bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white'>Login</button>}
    </>

    return (
        <nav className={`fixed left-0 top-0 z-50 flex w-full items-center justify-between gap-3 px-4 transition-all md:px-8 lg:px-16 xl:px-24 ${isScrolled || isMenuOpen ? 'bg-white/95 py-3 text-gray-700 shadow-md backdrop-blur-lg md:py-4' : 'py-4 md:py-6'}`}>
            <Link to='/' onClick={() => setIsMenuOpen(false)} className='shrink-0'><img src={assets.logo} alt='Bupatara Chiangmai home' className='h-9' /></Link>
            <div className='hidden items-center justify-center gap-3 md:flex lg:gap-6 xl:gap-8'>
                {links.map((link) => <Link key={link.path} to={link.path} aria-current={isActive(link.path) ? 'page' : undefined} className={`text-sm ${isActive(link.path) ? 'font-semibold text-[#0F766E]' : 'font-medium text-[#334155]'}`}>{link.name}</Link>)}
            </div>
            <div className='hidden shrink-0 items-center gap-3 md:flex'>
                <button type='button' onClick={toggleTheme} aria-label='Toggle theme' className='rounded-full border border-[#CBD5E1] bg-white p-2'>{isDarkMode ? <Moon size={17} /> : <Sun size={17} />}</button>
                <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label='Choose language' className='rounded-lg border border-[#CBD5E1] bg-white px-2 py-2 text-sm'>{['en','th','zh','ja'].map((code) => <option key={code} value={code}>{code.toUpperCase()}</option>)}</select>
                <button type='button' onClick={() => setIsSearchModalOpen(true)} aria-label='Quick search' className='rounded-full border border-[#CBD5E1] bg-white p-2'><img src={assets.searchIcon} alt='' className='h-5 w-5' /></button>
                {actionLinks}
            </div>
            <div className='flex items-center gap-3 md:hidden'>
                {user && <button type='button' onClick={logout} className='text-sm font-semibold text-[#0F766E]'>Sign out</button>}
                <button type='button' onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'} className='rounded-md p-2'><img src={isMenuOpen ? assets.closeMenu : assets.menuIcon} alt='' className='h-5 w-5 brightness-0' /></button>
            </div>
            <div className={`fixed inset-0 z-40 flex h-screen flex-col items-center justify-center gap-7 bg-white px-6 text-[#0F172A] transition-all md:hidden ${isMenuOpen ? 'translate-x-0 opacity-100' : 'pointer-events-none -translate-x-full opacity-0'}`}>
                <button type='button' onClick={() => setIsMenuOpen(false)} className='absolute right-5 top-5 rounded-full border border-[#CBD5E1] px-4 py-2 text-sm'>Close</button>
                {links.map((link) => <Link key={link.path} to={link.path} onClick={() => setIsMenuOpen(false)} className={`text-lg ${isActive(link.path) ? 'font-semibold text-[#0F766E]' : ''}`}>{link.name}</Link>)}
                <button type='button' onClick={toggleTheme} className='flex items-center gap-2'>{isDarkMode ? <Moon size={18} /> : <Sun size={18} />} Theme</button>
                {actionLinks}
            </div>
        </nav>
    )
}

export default Navbar
