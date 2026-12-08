require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Seed 3 hubs (one with isOperational: false as required)
    const hubCount = await Hub.countDocuments();
    if (hubCount === 0) {
      await Hub.insertMany([
        {
          name: 'Ahmedabad Central Hub',
          city: 'Ahmedabad',
          pincode: '380001',
          isOperational: true,
        },
        {
          name: 'Surat Express Hub',
          city: 'Surat',
          pincode: '395003',
          isOperational: true,
        },
        {
          name: 'Vadodara Maintenance Hub',
          city: 'Vadodara',
          pincode: '390001',
          isOperational: false,
        },
      ]);
      console.log('Seeded 3 hubs (1 non-operational).');
    } else {
      console.log(`Hubs already exist (${hubCount} found), skipping hub seed.`);
    }

    // Seed 1 delivery agent directly in DB (register endpoint ignores role)
    const existingAgent = await Customer.findOne({ email: 'agent@swiftparcel.com' });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('agent123', 10);
      await Customer.create({
        name: 'Ravi Delivery Agent',
        email: 'agent@swiftparcel.com',
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log('Seeded delivery agent: agent@swiftparcel.com / agent123');
    } else {
      console.log('Agent account already exists.');
    }

    await mongoose.disconnect();
    console.log('Seeding complete!');
  } catch (err) {
    console.error('Seeding error:', err.message);
    process.exit(1);
  }
};

seedData();
