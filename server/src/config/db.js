const mongoose = require('mongoose');
const env = require('./env');

let memoryServer = null;

async function connectDB(customUri) {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    const uri = customUri || env.mongoUri;

    if (uri) {
        try {
            await mongoose.connect(uri, {
                dbName: 'the_learning_collegiate',
                serverSelectionTimeoutMS: 8000,
            });
            console.log(`[DB] Connected to MongoDB (${mongoose.connection.host}/${mongoose.connection.name})`);
            return mongoose.connection;
        } catch (err) {
            if (!env.allowInMemoryDb || env.isProd) {
                throw err;
            }
            console.warn(
                `[DB] Remote MongoDB unavailable (${err.message}). Falling back to local in-memory MongoDB for development.`
            );
        }
    }

    if (!env.allowInMemoryDb || env.isProd) {
        throw new Error('MONGODB_URI is required when in-memory database fallback is disabled.');
    }

    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
        binary: {
            version: process.env.MONGOMS_VERSION || '6.0.15',
        },
        instance: {
            dbName: 'the_learning_collegiate',
        },
    });
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log('[DB] Connected to local in-memory MongoDB instance');
    return mongoose.connection;
}

async function disconnectDB() {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
    if (memoryServer) {
        await memoryServer.stop();
        memoryServer = null;
    }
}

module.exports = { connectDB, disconnectDB };

