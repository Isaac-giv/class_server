const mongoose = require('mongoose');
require('dotenv').config();

const testConnection = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;
    console.log('Attempting to connect to MongoDB...');
    console.log('Connection string (masked):', mongoURI.replace(/:([^@]+)@/, ':***@'));
    
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
    });
    
    console.log('✅ MongoDB Connected successfully!');
    console.log('📊 Database:', conn.connection.name);
    console.log('🌐 Host:', conn.connection.host);
    
    // List collections
    const collections = await conn.connection.db.listCollections().toArray();
    console.log('📁 Collections:', collections.map(c => c.name).join(', ') || '(none yet)');
    
    await mongoose.disconnect();
    console.log('✅ Disconnected');
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.log('\n🔧 Troubleshooting steps:');
      console.log('1. Go to MongoDB Atlas → Network Access → IP Access List');
      console.log('2. Click "Add IP Address" → "Add Current IP Address"');
      console.log('3. Or click "Allow Access from Anywhere" (0.0.0.0/0) for testing');
    }
    
    if (error.message.includes('authentication failed')) {
      console.log('\n🔧 Check your username and password in the connection string');
    }
    
    process.exit(1);
  }
};

testConnection();
