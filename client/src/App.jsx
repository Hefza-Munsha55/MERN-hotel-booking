import React, { useEffect } from 'react'
import Navbar from './components/Navbar'
import { Route, Routes, useLocation } from 'react-router-dom'

import Home from './pages/Home'
import AboutUs from './pages/AboutUs'
import Offers from './pages/Offers'
import Gallery from './pages/Gallery'
import AllRooms from './pages/AllRooms'
import RoomDetails from './pages/RoomDetails'
import MyBookings from './pages/MyBookings'
import Login from './pages/Login'

import Footer from './components/Footer'
import HotelReg from './components/HotelReg'

import Layout from './pages/hotelOwner/Layout'
import Dashboard from './pages/hotelOwner/Dashboard'
import AddRoom from './pages/hotelOwner/AddRoom'
import SetRoom from './pages/hotelOwner/SetRoom.jsx'
import EditRoom from './pages/hotelOwner/EditRoom'
import DeleteRoom from './pages/hotelOwner/DeleteRoom'
import ExportReports from './pages/hotelOwner/ExportReports'

import { Toaster } from 'react-hot-toast'
import { useAppContext } from './context/AppContext.jsx'
import Loader from './components/Loader.jsx'
import SearchModal from './components/SearchModal.jsx'
import ChiangMaiConcierge from './components/ChiangMaiConcierge.jsx'
import { startTranslationObserver, translateDocument } from './i18n/translator'

const App = () => {
    const { pathname } = useLocation()

    const isOwnerPath = pathname === '/owner' || pathname.startsWith('/owner/')
    const isPaymentPath = /\/(payment|payments|checkout)(\/|$|-)/i.test(pathname)

    const { showHotelReg, language } = useAppContext()

    useEffect(() => {
        // Owner / Admin pages must always remain English
        if ( isOwnerPath || isPaymentPath ) {
            translateDocument('en')
            document.documentElement.lang = 'en'
            return undefined
        }

        document.documentElement.lang = language === 'zh' ? 'zh-CN' : language

        return startTranslationObserver(language)
    }, [ language, pathname, isOwnerPath, isPaymentPath ])

    return (
        <div className = { isOwnerPath ? 'min-h-screen' : '' }>
            <Toaster />

            { !isOwnerPath && <Navbar /> }
            { !isOwnerPath && <SearchModal /> }
            { !isOwnerPath && <ChiangMaiConcierge /> }
            { showHotelReg && <HotelReg /> }

            <div className = 'min-h-[70vh]'>
                <Routes>
                    <Route path = '/' element = { <Home /> } />
                    <Route path = '/login' element = { <Login /> } />
                    <Route path = '/rooms' element = { <AllRooms /> } />
                    <Route path = '/about' element = { <AboutUs /> } />
                    <Route path = '/offers' element = { <Offers /> } />
                    <Route path = '/gallery' element = { <Gallery /> } />
                    <Route path = '/rooms/:id' element = { <RoomDetails /> } />
                    <Route path = '/my-bookings' element = { <MyBookings /> } />
                    <Route path = '/loader/:nextUrl' element = { <Loader /> } />

                    <Route path = '/owner' element = { <Layout /> }>
                        <Route index element = { <Dashboard /> } />
                        <Route path = 'add-room' element = { <AddRoom /> } />
                        <Route path = 'set-room' element = { <SetRoom /> } />
                        <Route path = 'edit-room' element = { <EditRoom /> } />
                        <Route path = 'delete-room' element = { <DeleteRoom /> } />
                        <Route path = 'export-reports' element = { <ExportReports /> } />
                    </Route>
                </Routes>
            </div>

            { !isOwnerPath && <Footer /> }
        </div>
    )
}

export default App
