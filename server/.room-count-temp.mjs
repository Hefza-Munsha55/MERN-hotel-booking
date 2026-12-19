import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Room from './models/Room.js';
dotenv.config({ path: ['.env.local', '.env'] });
try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  console.log(`Room documents: ${await Room.countDocuments()}`);
} catch (error) {
  console.log(`Room count unavailable: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
}
