import axios from 'axios'
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'

axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL || ''

const AppContext = createContext()

const supportedLanguages = [ 'en', 'th', 'zh', 'ja' ]

const getSavedLanguage = () => {
    try {
        const savedLanguage = localStorage.getItem('bupatara-language')
        return supportedLanguages.includes(savedLanguage) ? savedLanguage : 'en'
    } catch {
        return 'en'
    }
}

const getSavedTheme = () => {
    try {
        return localStorage.getItem('bupatara-theme') === 'dark'
    } catch {
        return false
    }
}

const getSavedFavorites = () => {
    try {
        const raw = localStorage.getItem('bupatara-favorites')
        const parsed = raw ? JSON.parse(raw) : []
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

export const AppProvider = ({ children }) => {
    const currency = '฿'
    const navigate = useNavigate()
    const [ token, setToken ] = useState(() => localStorage.getItem('bupatara-token') || '')
    const [ user, setUser ] = useState(() => {
        try { return JSON.parse(localStorage.getItem('bupatara-user') || 'null') } catch { return null }
    })
    const isLoaded = true
    const getToken = useCallback(async () => token || null, [ token ])

    const [ isOwner, setIsOwner ] = useState(false)
    const [ isOwnerChecked, setIsOwnerChecked ] = useState(false)
    const [ showHotelReg, setShowHotelReg ] = useState(false)
    const [ searchedCities, setSearchedCities ] = useState([])
    const [ rooms, setRooms ] = useState([])
    const [ roomsLoading, setRoomsLoading ] = useState(true)
    const [ language, setLanguageState ] = useState(getSavedLanguage)
    const [ isDarkMode, setIsDarkMode ] = useState(getSavedTheme)
    const [ favoriteRoomIds, setFavoriteRoomIds ] = useState(getSavedFavorites)
    const [ isSearchModalOpen, setIsSearchModalOpen ] = useState(false)

    const login = useCallback((authData) => {
        localStorage.setItem('bupatara-token', authData.token)
        localStorage.setItem('bupatara-user', JSON.stringify(authData.user))
        setToken(authData.token)
        setUser(authData.user)
        setIsOwner(authData.user.role === 'hotelOwner')
        setIsOwnerChecked(true)
    }, [])

    const logout = useCallback(() => {
        localStorage.removeItem('bupatara-token')
        localStorage.removeItem('bupatara-user')
        setToken('')
        setUser(null)
        setIsOwner(false)
    }, [])

    useEffect(() => {
        if (token) axios.defaults.headers.common.Authorization = `Bearer ${token}`
        else delete axios.defaults.headers.common.Authorization
    }, [ token ])

    const setLanguage = useCallback((nextLanguage) => {
        const normalizedLanguage = String(nextLanguage || '').toLowerCase()
        if (!supportedLanguages.includes(normalizedLanguage)) return

        try {
            localStorage.setItem('bupatara-language', normalizedLanguage)
        } catch (error) {
            console.error('Unable to save language preference:', error)
        }

        setLanguageState(normalizedLanguage)
    }, [])

    const toggleTheme = useCallback(() => {
        setIsDarkMode((prev) => {
            const next = !prev
            try {
                localStorage.setItem('bupatara-theme', next ? 'dark' : 'light')
            } catch {
                // ignore storage errors
            }
            return next
        })
    }, [])

    const toggleFavorite = useCallback((roomId) => {
        if (!roomId) return
        setFavoriteRoomIds((prev) => {
            const exists = prev.includes(roomId)
            const next = exists ? prev.filter((id) => id !== roomId) : [ ...prev, roomId ]
            try {
                localStorage.setItem('bupatara-favorites', JSON.stringify(next))
            } catch {
                // ignore storage errors
            }
            toast.success(exists ? 'Removed from saved rooms' : 'Saved to your wishlist')
            return next
        })
    }, [])

    const fetchRooms = useCallback(async (params = {}) => {
        try {
            setRoomsLoading(true)
            const { data } = await axios.get('/api/rooms', { params })

            if (data.success) {
                setRooms(data.rooms || [])
            } else {
                toast.error(data.message || 'Failed to load rooms')
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setRoomsLoading(false)
        }
    }, [])

    useEffect(() => {
        document.documentElement.lang = language === 'zh' ? 'zh-CN' : language
    }, [ language ])

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light')
    }, [ isDarkMode ])

    useEffect(() => {
        if (!isLoaded) return

        let cancelled = false

        const fetchUser = async () => {
            setIsOwnerChecked(false)

            if (!user || !token) {
                setIsOwner(false)
                setSearchedCities([])
                setIsOwnerChecked(true)
                return
            }

            try {
                const { data } = await axios.get('/api/user', {
                    headers: { Authorization: `Bearer ${token}` }
                })

                if (cancelled) return

                if (data.success) {
                    setIsOwner(['hotelOwner', 'admin'].includes(data.role))
                    setSearchedCities(data.recentSearchedCities || [])
                } else {
                    setIsOwner(false)
                }
            } catch (error) {
                if (!cancelled) {
                    setIsOwner(false)
                    console.error('Fetch user error:', error.message)
                }
            } finally {
                if (!cancelled) setIsOwnerChecked(true)
            }
        }

        fetchUser()

        return () => {
            cancelled = true
        }
    }, [ isLoaded, user, token ])

    useEffect(() => {
        fetchRooms()
    }, [ fetchRooms ])

    const value = {
        currency,
        navigate,
        user,
        login,
        logout,
        isLoaded,
        getToken,
        isOwner,
        isOwnerChecked,
        setIsOwner,
        axios,
        toast,
        showHotelReg,
        setShowHotelReg,
        searchedCities,
        setSearchedCities,
        rooms,
        setRooms,
        roomsLoading,
        fetchRooms,
        language,
        setLanguage,
        isDarkMode,
        toggleTheme,
        favoriteRoomIds,
        toggleFavorite,
        isSearchModalOpen,
        setIsSearchModalOpen,
    }

    return (
        <AppContext.Provider value = { value }>
            { children }
        </AppContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAppContext = () => useContext(AppContext)
