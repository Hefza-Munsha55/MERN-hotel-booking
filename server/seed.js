import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './configs/db.js';
import Hotel from './models/Hotel.js';
import Room from './models/Room.js';
import User from './models/User.js';

dotenv.config({ path: ['.env.local', '.env'] });

const seed = async () => {
  try {
    await connectDB();
    console.log('DB Connected for seeding');

    const existingRoomCount = await Room.countDocuments();
    if (existingRoomCount > 0) {
      console.log(`Seed skipped: ${existingRoomCount} rooms already exist.`);
      await mongoose.disconnect();
      return;
    }

    const ownerId = 'test-owner-123';

    await User.findOneAndUpdate(
      { _id: ownerId },
      {
        _id: ownerId,
        username: 'Niran & Pim (Bupatara Hosts)',
        email: 'host@bupatarachiangmai.com',
        image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=240&q=80',
        role: 'hotelOwner',
        recentSearchedCities: ['Chiang Mai'],
      },
      { upsert: true, new: true }
    );

    const hotel = await Hotel.create({
      name: 'Bupatara Chiangmai',
      address: '12/1 Phra Pok Klao Road, Soi 4, Phra Sing, Chiang Mai 50200',
      contact: '+66 53 814 679',
      owner: ownerId,
      city: 'Chiang Mai',
    });

    console.log('Hotel created:', hotel._id);

    const rooms = [
      {
        hotel: hotel._id,
        hotelName: hotel.name,
        roomType: 'Standard Double Room',
        pricePerNight: 1850,
        maxGuests: 2,
        sizeSqm: 28,
        bedType: 'Queen Bed',
        discountPercent: 15,
        description: 'Warm teak accents, crisp cotton linens, and sunlit Old City charm — ideal for solo explorers and couples seeking a serene base near Wat Phra Singh.',
        amenities: ['Free Wi-Fi', 'Free Breakfast', 'Air Conditioning', 'Private Bathroom', 'TV', 'Hair Dryer'],
        images: [
          'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000&q=80',
          'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1000&q=80',
          'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=1000&q=80',
        ],
        isAvailable: true,
      },
      {
        hotel: hotel._id,
        hotelName: hotel.name,
        roomType: 'Superior Balcony Twin',
        pricePerNight: 2400,
        maxGuests: 3,
        sizeSqm: 34,
        bedType: '2 Twin Beds',
        discountPercent: 10,
        description: 'Private teakwood balcony overlooking quiet Phra Sing lanes, paired with twin plush beds, espresso nook, and poolside access.',
        amenities: ['Free Wi-Fi', 'Free Breakfast', 'Room Service', 'Pool Access', 'Air Conditioning', 'Private Bathroom', 'TV'],
        images: [
          'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1000&q=80',
          'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=1000&q=80',
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1000&q=80',
        ],
        isAvailable: true,
      },
      {
        hotel: hotel._id,
        hotelName: hotel.name,
        roomType: 'Deluxe Lanna Sanctuary',
        pricePerNight: 3600,
        maxGuests: 3,
        sizeSqm: 44,
        bedType: 'King Bed',
        discountPercent: 20,
        description: 'Handcrafted Northern Thai textiles, soaking tub, and panoramic Doi Suthep mountain silhouettes at golden hour.',
        amenities: ['Free Wi-Fi', 'Free Breakfast', 'Room Service', 'Mountain View', 'Pool Access', 'Garden', 'Air Conditioning', 'Private Bathroom'],
        images: [
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1000&q=80',
          'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1000&q=80',
          'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=1000&q=80',
        ],
        isAvailable: true,
      },
      {
        hotel: hotel._id,
        hotelName: hotel.name,
        roomType: 'Family Garden Suite',
        pricePerNight: 4900,
        maxGuests: 5,
        sizeSqm: 62,
        bedType: '1 King + 2 Twin Beds',
        discountPercent: 20,
        description: 'Spacious two-zone retreat opening directly onto our tropical courtyard garden and outdoor pool deck, designed for families and longer stays.',
        amenities: ['Free Wi-Fi', 'Free Breakfast', 'Room Service', 'Pool Access', 'Garden', 'Parking', 'Furniture Included', 'Air Conditioning'],
        images: [
          'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1000&q=80',
          'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=1000&q=80',
          'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=1000&q=80',
        ],
        isAvailable: true,
      },
      {
        hotel: hotel._id,
        hotelName: hotel.name,
        roomType: 'Poolside Heritage King',
        pricePerNight: 3150,
        maxGuests: 2,
        sizeSqm: 38,
        bedType: 'King Bed',
        discountPercent: 12,
        description: 'Step out onto the wooden pool deck each morning. Features bespoke rattan seating, rainfall shower, and curated Chiang Mai coffee.',
        amenities: ['Free Wi-Fi', 'Free Breakfast', 'Pool Access', 'Room Service', 'Air Conditioning', 'TV', 'Private Bathroom'],
        images: [
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1000&q=80',
          'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1000&q=80',
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1000&q=80',
        ],
        isAvailable: true,
      },
      {
        hotel: hotel._id,
        hotelName: hotel.name,
        roomType: 'Old City Penthouse Suite',
        pricePerNight: 6800,
        maxGuests: 4,
        sizeSqm: 78,
        bedType: '2 King Beds',
        discountPercent: 25,
        description: 'Top-floor sanctuary with wrap-around terrace overlooking Chiang Mai temple spires and Doi Suthep, complete with private lounge.',
        amenities: ['Free Wi-Fi', 'Free Breakfast', 'Room Service', 'Mountain View', 'Pool Access', 'Parking', 'Furniture Included', 'Security Cameras', 'Accessible to Disabled'],
        images: [
          'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1000&q=80',
          'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1000&q=80',
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1000&q=80',
        ],
        isAvailable: true,
      },
      {
        hotel: hotel._id,
        hotelName: hotel.name,
        roomType: 'Boutique Studio Loft',
        pricePerNight: 2750,
        maxGuests: 2,
        sizeSqm: 36,
        bedType: 'King Bed',
        discountPercent: 15,
        description: 'Airy corner studio with artisan woodwork, work-friendly lounge nook, rainfall shower, and curated local tea bar.',
        amenities: ['Free Wi-Fi', 'Free Breakfast', 'Air Conditioning', 'TV', 'Private Bathroom', 'Room Service', 'Furniture Included'],
        images: [
          'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=1000&q=80',
          'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=1000&q=80',
          'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=1000&q=80',
        ],
        isAvailable: true,
      },
      {
        hotel: hotel._id,
        hotelName: hotel.name,
        roomType: 'Royal Emerald Pavilion Suite',
        pricePerNight: 5600,
        maxGuests: 4,
        sizeSqm: 68,
        bedType: '1 King + 1 Queen Bed',
        discountPercent: 18,
        description: 'Signature garden-level pavilion featuring private veranda seating, deep soaking tub, and direct emerald courtyard access.',
        amenities: ['Free Wi-Fi', 'Free Breakfast', 'Room Service', 'Pool Access', 'Garden', 'Mountain View', 'Parking', 'Private Bathroom'],
        images: [
          'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=1000&q=80',
          'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=1000&q=80',
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1000&q=80',
        ],
        isAvailable: true,
      },
    ];

    await Room.insertMany(rooms);
    console.log(`${rooms.length} Rooms Created Successfully!`);
    process.exit(0);
  } catch (error) {
    console.log('Seed Error:', error.message);
    process.exit(1);
  }
};

seed();
