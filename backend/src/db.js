import mongoose from 'mongoose';
import { config } from './config.js';

let reconnectTimer;

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export async function connectDatabase() {
  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log('MongoDB connected');
    if (reconnectTimer) clearTimeout(reconnectTimer);
  } catch (error) {
    console.error(`MongoDB unavailable: ${error.message}`);
    if (!reconnectTimer) {
      reconnectTimer = setTimeout(() => {
        reconnectTimer = undefined;
        connectDatabase();
      }, 10000);
    }
  }
}

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected');
});

