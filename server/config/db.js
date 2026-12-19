import mongoose from 'mongoose'

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error('Set MONGODB_URI in server/.env')
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    })

    console.log('MongoDB connected successfully!')
  } catch (error) {
    console.error('Actual MongoDB error:', error)
    throw error
  }
}