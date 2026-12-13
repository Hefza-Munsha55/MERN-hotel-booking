import React from 'react'
import { MapPin, Phone, ExternalLink, Navigation } from 'lucide-react'

const mapUrl = 'https://maps.google.com/maps?q=Hotel%20O%20Bupatara%20Chiangmai%2C%2012%2F1%20Phra%20Pok%20Klao%20Road%20Soi%204%2C%20Phra%20Sing%2C%20Chiang%20Mai%2050200%2C%20Thailand&z=16&output=embed'
const directionsUrl = 'https://www.google.com/maps/search/?api=1&query=Hotel%20O%20Bupatara%20Chiangmai%2C%2012%2F1%20Phra%20Pok%20Klao%20Road%20Soi%204%2C%20Phra%20Sing%2C%20Chiang%20Mai%2050200%2C%20Thailand'

const HotelLocation = () => {
    return (
        <section id = 'contact' className = 'w-full scroll-mt-24 bg-[#E8F0EE] px-6 py-20 md:px-16 md:py-24 lg:px-24 xl:px-32'>
            <div className = 'mx-auto max-w-7xl'>

                <div className = 'mb-10 text-center'>
                    <p className = 'inline-flex items-center gap-2 rounded-full bg-[#DCF2EE] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0F766E]'>
                        <MapPin size = {14} />
                        Visit Bupatara
                    </p>

                    <h2 className = 'mt-4 font-mali text-3xl text-[#0F172A] md:text-4xl'>
                        Find Us in Chiang Mai
                    </h2>

                    <p className = 'mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#475569] md:text-base'>
                        Use the map to plan your visit, or contact the property before you travel.
                    </p>
                </div>

                <div className = 'grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[1.5fr_1fr]'>

                    {/* Google Maps */}
                    <div className = 'overflow-hidden rounded-[24px] border border-[#CBD5E1] bg-white shadow-lg shadow-[#0F766E]/10 transition-colors hover:border-[#0F766E]'>
                        <iframe title = 'Bupatara Chiangmai location on Google Maps' src = { mapUrl } className = 'block h-[320px] w-full md:h-[420px]' loading = 'lazy' allowFullScreen referrerPolicy = 'strict-origin-when-cross-origin' />
                    </div>

                    {/* Contact Details */}
                    <div className = 'flex flex-col justify-center rounded-[24px] border border-[#CBD5E1] bg-white p-6 shadow-sm transition-colors hover:border-[#0F766E] md:p-8'>
                        <p className = 'text-xs font-semibold uppercase tracking-[0.18em] text-[#0F766E]'>
                            Contact & Directions
                        </p>

                        <h3 className = 'mt-3 font-mali text-2xl text-[#0F172A]'>
                            Bupatara Chiangmai
                        </h3>

                        <div className = 'mt-6 flex items-start gap-3'>
                            <span className = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DCF2EE] text-[#0F766E]'>
                                <MapPin size = {19} />
                            </span>

                            <p className = 'pt-1 text-sm leading-7 text-[#475569]'>
                                12/1 Phra Pok Klao Road, Soi 4, Phra Sing, Mueang Chiang Mai, Chiang Mai 50200, Thailand
                            </p>
                        </div>

                        <div className = 'mt-5 flex items-center gap-3 border-t border-[#CBD5E1] pt-5'>
                            <span className = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E4F3E8] text-[#15803D]'>
                                <Phone size = {18} />
                            </span>

                            <div>
                                <p className = 'text-xs font-semibold uppercase tracking-wider text-[#64748B]'>
                                    Telephone listing
                                </p>
                                <a href = 'tel:+6653814679' className = 'mt-1 inline-block text-sm font-medium text-[#0F172A] transition hover:text-[#0F766E]'>
                                    +66 53 814 679
                                </a>
                            </div>
                        </div>

                        <a href = { directionsUrl } target = '_blank' rel = 'noopener noreferrer' className = 'mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#0F766E]/15 transition hover:-translate-y-0.5 hover:bg-[#115E59]'>
                            <Navigation size = {17} />
                            Get Directions
                            <ExternalLink size = {14} />
                        </a>

                        <p className = 'mt-4 text-xs leading-5 text-[#64748B]'>
                            Contact details may change; please verify the current number with the property before travelling.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default HotelLocation