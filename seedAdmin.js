const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Create default admin user
const createAdminUser = async () => {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@farm.com' });
    
    if (existingAdmin) {
      console.log('Admin user already exists!');
      console.log('Email: admin@farm.com');
      console.log('Password: admin123');
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    // Create admin user
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@farm.com',
      phone: '+1234567890',
      address: 'System Address',
      role: 'Admin',
      password: hashedPassword
    });

    console.log('Default admin user created successfully!');
    console.log('===========================================');
    console.log('Email: admin@farm.com');
    console.log('Password: admin123');
    console.log('===========================================');
    console.log('Please change the password after first login!');

  } catch (error) {
    console.error('Error creating admin user:', error);
  }
};

// Run the script
const run = async () => {
  await connectDB();
  await createAdminUser();
  process.exit(0);
};

run();