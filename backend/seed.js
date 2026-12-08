require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const sampleDoctors = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'General Physician',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Cardiologist',
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Kulkarni',
    specialization: 'Dermatologist',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Kavita Sharma',
    specialization: 'Orthopedic Surgeon',
    consultationFee: 1500,
    isAvailable: false, // Unavailable doctor required for business-rule testing
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing doctors and recreate clean sample set
    await Doctor.deleteMany({});
    const insertedDoctors = await Doctor.insertMany(sampleDoctors);

    // Ensure a sample doctor user exists for testing doctor-only routes (/doctor, PATCH /doctors/:id, PATCH /appointments/:id/status)
    const doctorEmail = 'doctor@medislot.com';
    const existingDoctorUser = await User.findOne({ email: doctorEmail });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash('Doctor@123', 10);
      await User.create({
        name: 'Dr. Aarav Mehta',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
    }

    console.log(`Seeded ${insertedDoctors.length} doctors (including 1 unavailable doctor):`);
    insertedDoctors.forEach((doc) => {
      console.log(
        ` - ${doc.name} (${doc.specialization}) | Fee: Rs.${doc.consultationFee} | Available: ${doc.isAvailable} | ID: ${doc._id}`
      );
    });
    console.log('Sample doctor login for testing: doctor@medislot.com / Doctor@123');
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
