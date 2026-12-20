const mongoose = require('mongoose');
require('dotenv').config();

const app = require('./app');
const Experience = require('./models/Experience');

const PORT = process.env.PORT || 5000;

const sampleExperiences = [
    {
        name: 'London Thames Cruise',
        location: 'London, UK',
        price: 35,
        rating: 4.8,
        image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600',
        description: 'Enjoy beautiful views of London from the River Thames.'
    },
    {
        name: 'Edinburgh Castle Tour',
        location: 'Edinburgh, UK',
        price: 25,
        rating: 4.9,
        image: 'https://images.unsplash.com/photo-1569863959165-56dae551d4fc?w=600',
        description: 'Explore the historic Edinburgh Castle and discover Scotland’s fascinating royal history.'
    },
    {
        name: 'Harry Potter Studio Tour',
        location: 'London, UK',
        price: 55,
        rating: 5.0,
        image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600',
        description: 'Discover the magic of filmmaking and explore the world behind the famous wizarding films.'
    },
    {
        name: 'London Eye Experience',
        location: 'London, UK',
        price: 30,
        rating: 4.7,
        image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600',
        description: 'Enjoy panoramic views of London from the famous London Eye.'
    },
    {
        name: 'Edinburgh Whisky Tasting',
        location: 'Edinburgh, UK',
        price: 40,
        rating: 4.8,
        image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=600',
        description: 'Discover Scottish whisky traditions in a guided tasting.'
    },
    {
        name: 'Manchester Football Experience',
        location: 'Manchester, UK',
        price: 45,
        rating: 4.9,
        image: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=600',
        description: 'Explore the excitement and history of Manchester football.'
    },
    {
        name: 'Oxford University Walking Tour',
        location: 'Oxford, UK',
        price: 20,
        rating: 4.7,
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=600',
        description: 'Walk through historic colleges and beautiful university buildings.'
    },
    {
        name: 'London Food Walking Tour',
        location: 'London, UK',
        price: 32,
        rating: 4.8,
        image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600',
        description: 'Explore London through its diverse street food and local flavours.'
    },
    {
        name: 'Edinburgh Highlands Day Trip',
        location: 'Edinburgh, UK',
        price: 65,
        rating: 5.0,
        image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600',
        description: 'Discover Scotland’s dramatic landscapes on a guided day trip.'
    }
];

// Connect to MongoDB and start server
const startServer = async () => {
    try {
        await mongoose.connect(
            process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/outingly'
        );

        console.log('MongoDB connected successfully!');

        // Add sample experiences that don't already exist
        const existingExperiences = await Experience.find({}, 'name');

        const existingNames = existingExperiences.map(
            experience => experience.name
        );

        const newExperiences = sampleExperiences.filter(
            experience => !existingNames.includes(experience.name)
        );

        if (newExperiences.length > 0) {
            await Experience.insertMany(newExperiences);
            console.log(`${newExperiences.length} new experiences added!`);
        } else {
            console.log('All sample experiences already exist.');
        }

        app.listen(PORT, () => {
            console.log(`Outingly server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Server startup error:', error);
        process.exit(1);
    }
};

startServer();
