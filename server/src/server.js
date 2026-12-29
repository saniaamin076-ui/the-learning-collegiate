const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const { seedDatabase } = require('./services/seedService');
const { createApp } = require('./app');

async function start() {
  await connectDB();
  await seedDatabase();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[API] The Learning Collegiate API running on http://localhost:${env.port}`);
  });

  const shutdown = async () => {
    console.log('\n[API] Shutting down gracefully...');
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('[API] Failed to start server:', err);
  process.exit(1);
});
