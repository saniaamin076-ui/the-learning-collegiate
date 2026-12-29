const path = require('path');
const dotenv = require('dotenv');

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProd = NODE_ENV === 'production';

if (NODE_ENV !== 'test') {
    dotenv.config({ path: path.resolve(__dirname, '../../.env') });
}

if (isProd && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24)) {
    throw new Error('JWT_SECRET must be set and at least 24 characters in production.');
}

const env = {
    nodeEnv: NODE_ENV,
    isProd,
    port: Number(process.env.PORT) || 5000,
    mongoUri: process.env.MONGODB_URI || '',
    allowInMemoryDb: process.env.ALLOW_IN_MEMORY_DB !== 'false',
    clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    jwtSecret: process.env.JWT_SECRET || 'dev-only-learning-collegiate-jwt-secret-change-in-prod',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    cookieName: 'tlc_token',
    csrfCookieName: 'tlc_csrf',
    uploadDir: path.resolve(__dirname, '../../uploads'),
};

module.exports = env;

