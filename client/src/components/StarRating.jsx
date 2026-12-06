import React from 'react'
import { assets } from '../assets/assets'

const StarRating = ({ rating = 4 }) => {
    return (
        <div className = 'flex items-center gap-0.5'>
            { Array(5).fill('').map((_, index) => (
                <img
                    key = { index }
                    src = { rating > index ? assets.starIconFilled : assets.starIconOutlined }
                    alt = 'star-icon'
                    className = 'h-4.5 w-4.5'
                />
            ))}
        </div>
    )
}

export default StarRating
