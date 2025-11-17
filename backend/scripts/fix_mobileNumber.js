import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';

async function run(){
  await connectDB();
  const db = mongoose.connection.db;
  const users = db.collection('users');
  const cursor = users.find({ $or: [ { mobileNumber: null }, { mobileNumber: { $exists: false } } ] });
  let count = 0;
  while (await cursor.hasNext()){
    const doc = await cursor.next();
    const id = doc._id;
    const raw = doc.mobile || doc.mobileNumber || '';
    const clean = String(raw || '').replace(/\D+/g,'').trim();
    if (!clean){
      console.warn('Skipping user without mobile:', id, doc.mobile);
      continue;
    }
    // Check for existing user with same mobileNumber
    const existing = await users.findOne({ mobileNumber: clean });
    if (existing){
      console.warn('Conflict: another user already has mobileNumber', clean, 'ids:', id.toString(), existing._id.toString());
      continue;
    }
    const res = await users.updateOne({ _id: id }, { $set: { mobileNumber: clean } });
    console.log('Updated', id.toString(), '->', clean, 'matched', res.matchedCount, 'modified', res.modifiedCount);
    count++;
  }
  console.log('Done. Updated', count, 'documents.');
  process.exit(0);
}

run().catch(err=>{ console.error(err); process.exit(1); });
