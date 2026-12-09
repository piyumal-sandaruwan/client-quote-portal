import { connectDatabase } from './config/database.js';
import { getConfig } from './config/env.js';
import { createApp } from './app.js';

const config = getConfig();

try {
  await connectDatabase(config.MONGODB_URI);
  const app = createApp();
  app.listen(config.PORT, () => {
    console.log(`API server listening on port ${config.PORT}`);
  });
} catch (error) {
  console.error('Unable to start the API server:', error);
  process.exitCode = 1;
}
