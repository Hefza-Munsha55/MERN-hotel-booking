import React, { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

const dateLocales = {
    en: 'en-GB',
    th: 'th-TH',
    zh: 'zh-CN',
    ja: 'ja-JP',
}

const datePlaceholders = {
    en: 'DD/MM/YYYY',
    th: 'วว/ดด/ปปปป',
    zh: 'YYYY/MM/DD',
    ja: 'YYYY/MM/DD',
}

const parseDate = (value) => {
    if ( !value ) return null

    const [ year, month, day ] = value.split('-').map(Number)

    if ( !year || !month || !day ) return null

    return new Date(year, month - 1, day)
}

const formatISODate = (date) => {
    return `${ date.getFullYear() }-${ String(date.getMonth() + 1).padStart(2, '0') }-${ String(date.getDate()).padStart(2, '0') }`
}

const toISODateKey = (value) => {
    if (!value) return ''
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    return formatISODate(date)
}

const LocalizedDatePicker = ({
    id,
    value,
    onChange,
    language = 'en',
    minDate = '',
    disabled = false,
    bookedRanges = [],
}) => {
    const containerRef = useRef(null)

    const locale = dateLocales[ language ] || 'en-GB'
    const placeholder = datePlaceholders[ language ] || 'DD/MM/YYYY'

    const selectedDate = useMemo(() => parseDate(value), [ value ])
    const minimumDate = useMemo(() => parseDate(minDate), [ minDate ])

    const initialDate = selectedDate || minimumDate || new Date()

    const [ isOpen, setIsOpen ] = useState(false)
    const [ prevLanguage, setPrevLanguage ] = useState(language)
    const [ prevValue, setPrevValue ] = useState(value)

    const [ viewDate, setViewDate ] = useState(
        () => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1)
    )

    // Synchronize viewDate and close calendar on language change without setState-in-effect
    if ( value !== prevValue ) {
        setPrevValue(value)
        if ( selectedDate ) {
            setViewDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1))
        }
    }

    if ( language !== prevLanguage ) {
        setPrevLanguage(language)
        if ( isOpen ) {
            setIsOpen(false)
        }
    }

    // Close calendar when clicking outside
    useEffect(() => {
        if ( !isOpen ) return undefined

        const handleOutsideClick = (event) => {
            if ( !containerRef.current?.contains(event.target) ) {
                setIsOpen(false)
            }
        }

        const handleKeyDown = (event) => {
            if ( event.key === 'Escape' ) {
                setIsOpen(false)
            }
        }

        document.addEventListener('mousedown', handleOutsideClick)
        document.addEventListener('touchstart', handleOutsideClick)
        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick)
            document.removeEventListener('touchstart', handleOutsideClick)
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [ isOpen ])

    const formatDisplayDate = (date) => {
        return new Intl.DateTimeFormat(locale, {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        }).format(date)
    }

    const monthTitle = new Intl.DateTimeFormat(locale, {
        month: 'long',
        year: 'numeric',
    }).format(viewDate)

    const getFirstDayOfWeek = () => {
        try {
            const firstDay = new Intl.Locale(locale).weekInfo?.firstDay
            if ( firstDay !== undefined ) {
                return firstDay % 7
            }
        } catch {
            return language === 'zh' ? 1 : 0
        }

        return language === 'zh' ? 1 : 0
    }

    const firstDayOfWeek = getFirstDayOfWeek()

    const weekdayLabels = Array.from({ length: 7 }, (_, index) => {
        const dayIndex = (firstDayOfWeek + index) % 7
        const date = new Date(2023, 0, 1 + dayIndex)

        return new Intl.DateTimeFormat(locale, {
            weekday: 'short',
        }).format(date)
    })

    const year = viewDate.getFullYear()
    const month = viewDate.getMonth()

    const firstDateOfMonth = new Date(year, month, 1)
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const emptyCells = (firstDateOfMonth.getDay() - firstDayOfWeek + 7) % 7
    const totalCells = Math.ceil((emptyCells + daysInMonth) / 7) * 7

    const calendarDays = Array.from({ length: totalCells }, (_, index) => {
        const day = index - emptyCells + 1

        if ( day < 1 || day > daysInMonth ) {
            return null
        }

        return new Date(year, month, day)
    })

    const numberFormatter = new Intl.NumberFormat(locale, {
        useGrouping: false,
    })

    const todayValue = formatISODate(new Date())

    const isDateBooked = (dateValue) => {
        if (!bookedRanges?.length) return false
        return bookedRanges.some((range) => {
            const start = toISODateKey(range.checkInDate)
            const end = toISODateKey(range.checkOutDate)
            return start && end && dateValue >= start && dateValue < end
        })
    }

    const changeMonth = (amount) => {
        setViewDate((currentDate) => (
            new Date(
                currentDate.getFullYear(),
                currentDate.getMonth() + amount,
                1
            )
        ))
    }

    const selectDate = (date) => {
        const selectedValue = formatISODate(date)

        if ( minDate && selectedValue < minDate ) return

        onChange(selectedValue)
        setIsOpen(false)
    }

    const openCalendar = () => {
        if ( disabled ) return

        const dateToShow = selectedDate || minimumDate || new Date()

        setViewDate(new Date(dateToShow.getFullYear(), dateToShow.getMonth(), 1))
        setIsOpen((current) => !current)
    }

    return (
        <div
            ref = { containerRef }
            data-no-translate = 'true'
            className = 'relative w-full'
            lang = { locale }
        >
            {/* Date Input */}
            <button
                id = { id }
                type = 'button'
                onClick = { openCalendar }
                disabled = { disabled }
                aria-label = 'Choose date'
                aria-haspopup = 'dialog'
                aria-expanded = { isOpen }
                className = 'flex h-12 w-full min-w-0 items-center justify-between gap-3 rounded-lg border border-[#CBD5E1] bg-white px-3 text-left text-sm text-[#0F172A] outline-none transition-colors hover:border-[#0F766E] focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-60'
            >
                <span className = { selectedDate ? 'whitespace-nowrap' : 'whitespace-nowrap text-gray-400' }>
                    { selectedDate ? formatDisplayDate(selectedDate) : placeholder }
                </span>

                <CalendarDays size = { 18 } className = 'shrink-0 text-[#0F766E]' />
            </button>

            {/* Calendar Popup */}
            { isOpen && !disabled && (
                <div
                    role = 'dialog'
                    aria-label = 'Choose date'
                    data-no-translate = 'true'
                    className = 'absolute left-0 top-full z-[60] mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-[#CBD5E1] bg-white p-4 shadow-xl'
                >
                    {/* Calendar Header */}
                    <div className = 'mb-4 flex items-center justify-between gap-2'>
                        <button
                            type = 'button'
                            onClick = { () => changeMonth(-1) }
                            aria-label = 'Previous month'
                            className = 'flex h-9 w-9 items-center justify-center rounded-lg text-[#0F172A] transition hover:bg-[#E8F0EE]'
                        >
                            <ChevronLeft size = { 20 } />
                        </button>

                        <p className = 'text-sm font-semibold capitalize text-[#0F172A]'>
                            { monthTitle }
                        </p>

                        <button
                            type = 'button'
                            onClick = { () => changeMonth(1) }
                            aria-label = 'Next month'
                            className = 'flex h-9 w-9 items-center justify-center rounded-lg text-[#0F172A] transition hover:bg-[#E8F0EE]'
                        >
                            <ChevronRight size = { 20 } />
                        </button>
                    </div>

                    {/* Weekday Names */}
                    <div className = 'mb-2 grid grid-cols-7 gap-1'>
                        { weekdayLabels.map((day, index) => (
                            <div
                                key = { index }
                                className = 'flex h-8 items-center justify-center text-xs font-medium text-[#64748B]'
                            >
                                { day }
                            </div>
                        ))}
                    </div>

                    {/* Calendar Days */}
                    <div className = 'grid grid-cols-7 gap-1'>
                        { calendarDays.map((date, index) => {
                            if ( !date ) {
                                return <div key = { `empty-${index}` } className = 'h-9' />
                            }

                            const dateValue = formatISODate(date)
                            const isSelected = dateValue === value
                            const isToday = dateValue === todayValue
                            const isDisabled = Boolean(minDate && dateValue < minDate)
                            const isBooked = isDateBooked(dateValue)

                            return (
                                <button
                                    key = { dateValue }
                                    type = 'button'
                                    disabled = { isDisabled }
                                    onClick = { () => selectDate(date) }
                                    title = { isBooked ? 'Reserved date' : undefined }
                                    aria-label = { new Intl.DateTimeFormat(locale, {
                                        dateStyle: 'full',
                                    }).format(date) }
                                    aria-pressed = { isSelected }
                                    className = {`relative flex h-9 items-center justify-center rounded-lg text-sm transition
                                        ${ isSelected ? 'bg-[#0F766E] font-semibold text-white hover:bg-[#115E59]' : ''}
                                        ${ !isSelected && isBooked ? 'bg-[#FDE8E7] text-[#BD3F3C] line-through' : ''}
                                        ${ !isSelected && !isBooked && isToday ? 'border border-[#0F766E] font-semibold text-[#0F766E]' : ''}
                                        ${ !isSelected && !isBooked && !isToday ? 'text-[#0F172A] hover:bg-[#E8F0EE]' : ''}
                                        ${ isDisabled ? 'cursor-not-allowed opacity-25 hover:bg-transparent' : 'cursor-pointer'}`}
                                >
                                    { numberFormatter.format(date.getDate()) }
                                </button>
                            )
                        })}
                    </div>

                    { bookedRanges.length > 0 && (
                        <div className = 'mt-3 flex items-center gap-2 text-[11px] text-[#64748B]'>
                            <span className = 'inline-block h-2.5 w-2.5 rounded-sm bg-[#FDE8E7] ring-1 ring-[#BD3F3C]/40' />
                            <span>Highlighted dates are currently reserved</span>
                        </div>
                    )}

                    {/* Today Button */}
                    <div className = 'mt-3 flex justify-end border-t border-[#D4E2DF] pt-3'>
                        <button
                            type = 'button'
                            onClick = { () => {
                                const today = new Date()
                                const todayString = formatISODate(today)

                                if ( !minDate || todayString >= minDate ) {
                                    selectDate(today)
                                    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1))
                                }
                            }}
                            disabled = { Boolean(minDate && todayValue < minDate) }
                            className = 'rounded-lg px-3 py-1.5 text-xs font-medium text-[#0F766E] transition hover:bg-[#E8F0EE] disabled:cursor-not-allowed disabled:opacity-40'
                        >
                            { language === 'th' ? 'วันนี้' : language === 'zh' ? '今天' : language === 'ja' ? '今日' : 'Today' }
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default LocalizedDatePicker
