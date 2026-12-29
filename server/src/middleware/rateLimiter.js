const { rateLimit } = require('express-rate-limit');
const env = require('../config/env');

const isTest = env.nodeEnv === 'test';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 500 : 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});

const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 500 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions. Please wait a few minutes and try again.' },
});

const assistantLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: isTest ? 500 : 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many assistant requests. Please pause briefly.' },
});

module.exports = { authLimiter, publicFormLimiter, assistantLimiter };
