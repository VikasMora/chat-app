import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';

async function run() {
  await connectDB();
  const db = mongoose.connection.db;
  console.log('Indexes:');
  console.log(await db.collection('users').indexes());
  console.log('Users with mobileNumber null or missing:');
  const bad = await db.collection('users').find({ $or: [ { mobileNumber: null }, { mobileNumber: { $exists: false } } ] }).toArray();
  console.log(bad.length, 'documents');
  bad.slice(0,20).forEach(d => console.log(d._id, d.mobile, d.mobileNumber));
  process.exit(0);
}
run().catch(err => { console.error(err); process.exit(1); });