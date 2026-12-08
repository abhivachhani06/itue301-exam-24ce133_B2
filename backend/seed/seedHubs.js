require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('../models/Hub');

const sampleHubs = [
  {
    name: 'Anand Central Hub',
    city: 'Anand',
    pincode: '388001',
    isOperational: true
  },
  {
    name: 'Ahmedabad Express Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true
  },
  {
    name: 'Vadodara Sorting Center',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true
  },
  {
    name: 'Surat South Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: false
  }
];

const seedHubs = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not set in .env');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding hubs...');

    await Hub.deleteMany({});
    const inserted = await Hub.insertMany(sampleHubs);

    console.log(`Seeded ${inserted.length} hubs successfully:`);
    inserted.forEach((hub) => {
      console.log(
        ` - ${hub.name} (${hub.city}, ${hub.pincode}) | Operational: ${hub.isOperational} | ID: ${hub._id}`
      );
    });

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed hubs:', error.message);
    process.exit(1);
  }
};

seedHubs();
