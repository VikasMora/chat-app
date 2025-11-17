import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';

async function run(){
  await connectDB();
  const db = mongoose.connection.db;
  const users = db.collection('users');
  const raw = process.argv[2] || '9991234567';
  const clean = String(raw).replace(/\D+/g,'').trim();
  console.log('Searching for mobile:', raw, 'normalized:', clean);
  const docs = await users.find({ $or: [ { mobile: clean }, { mobileNumber: clean } ] }).toArray();
  console.log('Found', docs.length, 'documents');
  for (const d of docs) {
    console.log('---');
    console.log('_id:', d._id.toString());
    console.log('mobile:', d.mobile);
    console.log('mobileNumber:', d.mobileNumber);
    console.log('name:', d.name);
    console.log('createdAt:', d.createdAt || d._id.getTimestamp());
  }
  process.exit(0);
}

run().catch(err=>{ console.error(err); process.exit(1); });
