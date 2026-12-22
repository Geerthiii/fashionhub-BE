const dns = require('dns');
const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is missing in backend/.env');
  }

  // On Windows, Node's c-ares resolver may default to 127.0.0.1 and fail SRV lookups
  const currentServers = dns.getServers();
  if (
    uri.startsWith('mongodb+srv://') &&
    currentServers.every((s) => s === '127.0.0.1' || s === '::1')
  ) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log('✓ Connected to MongoDB Atlas');
}

module.exports = { connectDB };
