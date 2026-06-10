require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/matches', require('./routes/matchRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/communities', require('./routes/communityRoutes'));
app.use('/api/play-requests', require('./routes/playRequestRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

app.get('/', (req, res) => {
  res.send('API is running...');
});

const PORT = process.env.PORT || 5000;

const seedDatabase = async () => {
  try {
    const CommunityGroup = require('./models/CommunityGroup');
    const GameCategory = require('./models/GameCategory');
    const Report = require('./models/Report');
    
    // Only seed if empty
    if ((await GameCategory.countDocuments()) === 0) {
      await GameCategory.insertMany([{ name: 'Chess' }, { name: 'Carrom' }, { name: 'Badminton' }]);
      await CommunityGroup.insertMany([
        { name: 'Downtown Chess Club', location: 'Downtown Hub', isVerified: false },
        { name: 'Society Badminton', location: 'Greenwood Society', isVerified: true }
      ]);
      await Report.insertMany([
        { reporterName: 'Alice', reportedUserEmail: 'bob@example.com', reason: 'Spamming requests' }
      ]);
      console.log('Admin mock data seeded!');
    }
  } catch (e) { console.error('Seeding error', e); }
};

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  seedDatabase();
});
