import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useClerk, UserButton } from '@clerk/clerk-react'
import { useAppContext } from '../context/AppContext'
import { CalendarCheck, Moon, Sun } from 'lucide-react'

// My Booking icon for Hotel Owner
const BookIcon = () => <CalendarCheck size = {16} strokeWidth = {2} className = 'text-[#D97745]' />

// Theme toggle button (UI only)
const ThemeToggle = ({ isDarkMode, onToggle }) => (
    <button
        type = 'button'
        onClick = { onToggle }
        aria-label = { isDarkMode ? 'Switch to light theme' : 'Switch to dark theme' }
        aria-pressed = { isDarkMode }
        title = { isDarkMode ? 'Light Theme' : 'Dark Theme' }
        className = {`flex h-9 w-16 items-center rounded-full border p-1 transition-colors ${ isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-400 bg-gray-100'}`}
    >
        <span className = {`flex h-7 w-7 items-center justify-center rounded-full transition-all ${ isDarkMode ? 'translate-x-7 bg-gray-900 text-yellow-300' : 'translate-x-0 bg-white text-amber-500 shadow-sm'}`}>
            { isDarkMode ? <Moon size = {15} /> : <Sun size = {15} />}
        </span>
    </button>
)

// Clerk UserButton dropdown appearance
const userButtonAppearance = {
    variables: {
        colorPrimary: '#B96F4D',
        colorForeground: '#51443D',
        colorMutedForeground: '#918077',
        colorBackground: '#FFFDFA',
        colorBorder: '#E8DDD3',
        colorNeutral: '#B8A397',
        colorRing: '#C47755',
        fontFamily: "'Mali', cursive",
        fontFamilyButtons: "'Mali', cursive",
        borderRadius: '14px',
    },
    elements: {
        userButtonTrigger: {
            border: '2px solid #E8DDD3',
            borderRadius: '999px',
            padding: '2px',
            boxShadow: '0 2px 8px rgba(81, 68, 61, 0.08)',
        },
        userButtonPopoverCard: {
            minWidth: '260px',
            backgroundColor: '#FFFDFA',
            border: '1px solid #E8DDD3',
            borderRadius: '18px',
            boxShadow: '0 18px 45px rgba(81, 68, 61, 0.16)',
            padding: '8px',
        },
        userButtonPopoverMain: { padding: '4px' },
        userButtonPopoverActions: { gap: '5px', padding: '4px' },
        userButtonPopoverActionButton: {
            color: '#51443D',
            borderRadius: '12px',
            padding: '10px 12px',
            fontFamily: "'Mali', cursive",
            fontSize: '13px',
            transition: 'background-color 150ms ease',
        },
        userButtonPopoverActionButton__manageAccount: {
            backgroundColor: '#F8F1EB',
            color: '#8F5946',
        },
        userButtonPopoverActionButton__signOut: {
            backgroundColor: '#FFF4F2',
            color: '#C65C50',
        },
        userButtonPopoverActionButtonIconBox: { color: '#A65F46' },
        userButtonPopoverActionButtonIconBox__signOut: { color: '#C65C50' },
        userButtonPopoverCustomItemButton: {
            color: '#A65F46',
            borderRadius: '12px',
            padding: '10px 12px',
            fontFamily: "'Mali', cursive",
            fontSize: '13px',
            transition: 'background-color 150ms ease',
        },
        userButtonPopoverCustomItemButtonIconBox: {
            width: '16px',
            height: '16px',
            minWidth: '16px',
            minHeight: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#D97745',
        },
        userButtonPopoverActionItemButtonIcon: {
            width: '16px',
            height: '16px',
            color: '#D97745',
        },
        userButtonPopoverFooter: { display: 'none' },
    },
}

// Clerk Manage Account appearance
const userProfileAppearance = {
    variables: {
        colorPrimary: '#B96F4D',
        colorForeground: '#51443D',
        colorMutedForeground: '#918077',
        colorBackground: '#FFFDFA',
        colorBorder: '#E8DDD3',
        colorInput: '#FFFDFA',
        colorInputForeground: '#51443D',
        colorRing: '#C47755',
        colorSuccess: '#668F70',
        colorDanger: '#C65C50',
        fontFamily: "'Mali', cursive",
        fontFamilyButtons: "'Mali', cursive",
        borderRadius: '12px',
    },
    elements: {
        card: {
            backgroundColor: '#FFFDFA',
            border: '1px solid #E8DDD3',
            borderRadius: '20px',
            boxShadow: '0 20px 55px rgba(81, 68, 61, 0.15)',
        },
        navbar: {
            backgroundColor: '#FAF7F2',
            borderRight: '1px solid #E8DDD3',
        },
        navbarButton: {
            color: '#75665D',
            borderRadius: '12px',
            margin: '4px 8px',
            fontFamily: "'Mali', cursive",
        },
        navbarButton__active: {
            backgroundColor: '#F2E5DC',
            color: '#8F5946',
        },
        profileSectionTitle: {
            color: '#51443D',
            fontFamily: "'Mali', cursive",
        },
        profileSectionContent: { color: '#75665D' },
        profileSectionPrimaryButton: {
            backgroundColor: '#C47755',
            color: '#FFFFFF',
            borderRadius: '12px',
        },
        formButtonPrimary: {
            backgroundColor: '#C47755',
            color: '#FFFFFF',
            borderRadius: '12px',
            fontFamily: "'Mali', cursive",
        },
        formFieldInput: {
            backgroundColor: '#FFFDFA',
            border: '1px solid #E8DDD3',
            color: '#51443D',
            borderRadius: '10px',
        },
        formFieldLabel: {
            color: '#75665D',
            fontFamily: "'Mali', cursive",
        },
    },
}

const languages = [
    { code: 'en', label: 'English' },
    { code: 'th', label: 'ไทย' },
    { code: 'zh', label: '中文' },
    { code: 'ja', label: '日本語' },
]

const Navbar = () => {
    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'About Us', path: '/about' },
        { name: 'Rooms', path: '/rooms' },
        { name: 'Offers', path: '/offers' },
        { name: 'Gallery', path: '/gallery' },
    ]

    const [ isScrolled, setIsScrolled ] = useState(false)
    const [ isMenuOpen, setIsMenuOpen ] = useState(false)

    const { openSignIn } = useClerk()
    const location = useLocation()

    const { user, navigate, isOwner, language, setLanguage, isDarkMode, toggleTheme, setIsSearchModalOpen } = useAppContext()

    const isPaymentPage = /\/(payment|payments|checkout)(\/|$|-)/i.test(location.pathname)

    useEffect(() => {
        const handleScroll = () => setIsScrolled(location.pathname !== '/' || window.scrollY > 10)

        handleScroll()
        window.addEventListener('scroll', handleScroll)

        return () => window.removeEventListener('scroll', handleScroll)
    }, [ location.pathname ])

    const isActive = (path) => path === '/'
        ? location.pathname === '/'
        : location.pathname === path || location.pathname.startsWith(path + '/')

    const languageOptions = languages.map((item) => (
        <option key = { item.code } value = { item.code }>{ item.label }</option>
    ))

    return (
        <nav className = {`fixed top-0 left-0 z-50 flex w-full items-center justify-between gap-3 px-4 transition-all duration-300 md:px-8 lg:px-16 xl:px-24 ${ isScrolled || isMenuOpen ? 'bg-white/95 py-3 text-gray-700 shadow-md backdrop-blur-lg md:py-4' : 'py-4 md:py-6'}`}>
            <Link to = '/' onClick = {() => setIsMenuOpen(false)} className = 'shrink-0'>
                <img src = { assets.logo } alt = 'Bupatara Chiangmai home' className = 'h-9' />
            </Link>

            {/* Desktop navigation */}
            <div className = 'hidden items-center justify-center gap-3 md:flex lg:gap-6 xl:gap-8'>
                { navLinks.map((link) => (
                    <Link
                        key = { link.path }
                        to = { link.path }
                        aria-current = { isActive(link.path) ? 'page' : undefined }
                        className = {`group flex flex-col gap-1 whitespace-nowrap text-sm transition-colors ${ isScrolled ? 'text-gray-700' : 'text-gray-800'} ${ isActive(link.path) ? 'font-semibold' : 'font-medium'}`}
                    >
                        { link.name }
                        <span className = {`h-0.5 rounded-full transition-all duration-300 ${ isActive(link.path) ? 'w-full bg-blue-600' : 'w-0 bg-blue-600 group-hover:w-full'}`} />
                    </Link>
                ))}
            </div>

            {/* Desktop actions */}
            <div className = 'hidden shrink-0 items-center gap-3 md:flex lg:gap-4'>
                { !isPaymentPage && <ThemeToggle isDarkMode = { isDarkMode } onToggle = { toggleTheme } /> }

                <label className = 'flex items-center gap-1 text-sm text-gray-700' title = 'Choose language'>
                    <span className = 'sr-only'>Choose language</span>
                    <select
                        value = { language }
                        onChange = {(event) => setLanguage(event.target.value)}
                        aria-label = 'Choose language'
                        className = 'max-w-28 cursor-pointer rounded-lg border border-gray-400 bg-white px-2 py-2 text-sm text-gray-900 outline-none focus:border-blue-600'
                    >
                        { languageOptions }
                    </select>
                </label>

                { user && (
                    <button
                        className = 'rounded-full border border-gray-500 bg-white px-4 py-2 text-sm font-medium text-gray-900 transition hover:border-blue-600 hover:text-blue-600'
                        onClick = {() => navigate(isOwner ? '/owner' : '/my-bookings')}
                    >
                        { isOwner ? 'Dashboard' : 'My Booking' }
                    </button>
                )}

                <button
                    type = 'button'
                    onClick = { () => setIsSearchModalOpen(true) }
                    aria-label = 'Quick search (Ctrl+K)'
                    title = 'Quick search (Ctrl+K)'
                    className = 'flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-white/80 transition hover:border-[#A96F58]'
                >
                    <img src = { assets.searchIcon } alt = '' aria-hidden = 'true' className = 'h-5 w-5 brightness-0 opacity-85' />
                </button>

                { user ? (
                    <UserButton appearance = { userButtonAppearance } userProfileProps = {{ appearance: userProfileAppearance }}>
                        <UserButton.MenuItems>
                            <UserButton.Action label = 'manageAccount' />
                            { isOwner && <UserButton.Action label = 'My Booking' labelIcon = { <BookIcon /> } onClick = {() => navigate('/my-bookings')} /> }
                            <UserButton.Action label = 'signOut' />
                        </UserButton.MenuItems>
                    </UserButton>
                ) : (
                    <button onClick = { openSignIn } className = 'rounded-full bg-black px-5 py-2.5 text-sm text-white transition hover:bg-gray-800'>
                        Login
                    </button>
                )}
            </div>

            {/* Mobile controls */}
            <div className = 'flex items-center gap-3 md:hidden'>
                { user && (
                    <UserButton appearance = { userButtonAppearance } userProfileProps = {{ appearance: userProfileAppearance }}>
                        <UserButton.MenuItems>
                            <UserButton.Action label = 'manageAccount' />
                            { isOwner && <UserButton.Action label = 'My Booking' labelIcon = { <BookIcon /> } onClick = {() => navigate('/my-bookings')} /> }
                            <UserButton.Action label = 'signOut' />
                        </UserButton.MenuItems>
                    </UserButton>
                )}

                <button
                    type = 'button'
                    onClick = {() => setIsMenuOpen(!isMenuOpen)}
                    aria-label = { isMenuOpen ? 'Close navigation menu' : 'Open navigation menu' }
                    aria-expanded = { isMenuOpen }
                    className = 'rounded-md p-2'
                >
                    <img src = { isMenuOpen ? assets.closeMenu : assets.menuIcon } alt = '' className = 'h-5 w-5 brightness-0' />
                </button>
            </div>

            {/* Mobile navigation */}
            <div className = {`fixed inset-0 z-40 flex h-screen flex-col items-center justify-center gap-7 bg-white px-6 text-gray-800 transition-all duration-300 md:hidden ${ isMenuOpen ? 'translate-x-0 opacity-100' : 'pointer-events-none -translate-x-full opacity-0'}`}>
                <button
                    type = 'button'
                    onClick = {() => setIsMenuOpen(false)}
                    aria-label = 'Close navigation menu'
                    className = 'absolute right-5 top-5 rounded-full border border-gray-200 px-4 py-2 text-sm'
                >
                    Close
                </button>

                { navLinks.map((link) => (
                    <Link
                        key = { link.path }
                        to = { link.path }
                        onClick = {() => setIsMenuOpen(false)}
                        aria-current = { isActive(link.path) ? 'page' : undefined }
                        className = {`text-lg transition-colors ${ isActive(link.path) ? 'font-semibold text-blue-600' : 'text-gray-800'}`}
                    >
                        { link.name }
                    </Link>
                ))}

                { !isPaymentPage && (
                    <div className = 'flex items-center gap-3 text-sm font-medium text-gray-900'>
                        <span>Theme</span>
                        <ThemeToggle isDarkMode = { isDarkMode } onToggle = { toggleTheme } />
                    </div>
                )}

                <label className = 'flex items-center gap-2 text-sm font-medium text-gray-900' title = 'Choose language'>
                    <span>Language</span>
                    <select
                        value = { language }
                        onChange = {(event) => setLanguage(event.target.value)}
                        aria-label = 'Choose language'
                        className = 'rounded-lg border border-gray-400 bg-white px-3 py-2 text-gray-900 outline-none focus:border-blue-600'
                    >
                        { languageOptions }
                    </select>
                </label>

                { user && (
                    <button
                        className = 'rounded-full border border-gray-500 bg-white px-5 py-2 text-sm font-medium text-gray-900 transition hover:border-blue-600 hover:text-blue-600'
                        onClick = {() => { setIsMenuOpen(false); navigate(isOwner ? '/owner' : '/my-bookings') }}
>
                        { isOwner ? 'Dashboard' : 'My Booking' }
                    </button>
                )}

                { !user && (
                    <button
                        onClick = {() => { setIsMenuOpen(false); openSignIn() }}
                        className = 'rounded-full bg-black px-8 py-2.5 text-white'
                    >
                        Login
                    </button>
                )}
            </div>
        </nav>
    )
}

export default Navbar