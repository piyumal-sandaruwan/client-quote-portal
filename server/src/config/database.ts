import mongoose from 'mongoose';

let pendingConnection: Promise<typeof mongoose> | null = null;

export async function connectDatabase(uri: string): Promise<void> {
  if (mongoose.connection.readyState === 1) return;
  mongoose.set('strictQuery', true);
  if (!pendingConnection) {
    pendingConnection = mongoose.connect(uri).catch((error: unknown) => {
      pendingConnection = null;
      throw error;
    });
  }
  await pendingConnection;
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  pendingConnection = null;
}
