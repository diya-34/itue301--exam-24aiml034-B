require('dotenv').config();
const connectDB = require('./config/db');
const { registerReminderListener } = require('./listeners/reminderListener');
const app = require('./app');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined in environment variables.');
    }

    await connectDB();

    // Register domain event listeners once at server startup
    registerReminderListener();

    app.listen(PORT, () => {
      console.log(`MediSlot backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start MediSlot server:', error.message);
    process.exit(1);
  }
};

startServer();
