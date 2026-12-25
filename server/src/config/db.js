import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;

export async function connectDB() {
  const configuredUri = process.env.MONGO_URI?.trim();

  if (configuredUri) {
    try {
      await mongoose.connect(configuredUri);
      console.log(`Connected to MongoDB: ${mongoose.connection.host}`);
      return { isInMemory: false };
    } catch (err) {
      console.warn(`Could not connect to MONGO_URI (${err.message}). Falling back to embedded MongoDB.`);
    }
  }

  memoryServer = await MongoMemoryServer.create({
    instance: {
      dbName: 'recipeverse',
    },
  });
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log(`Connected to embedded MongoDB (MongoMemoryServer) at ${memUri}`);
  return { isInMemory: true };
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
