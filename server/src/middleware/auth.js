const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');

function signAuthToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[env.cookieName];
    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret);
    } catch {
      res.clearCookie(env.cookieName, { path: '/' });
      return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    }

    const user = await User.findById(payload.sub).select('-passwordHash -activationTokenHash -resetTokenHash');
    if (!user) {
      return res.status(401).json({ error: 'Account not found.' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        error:
          user.status === 'suspended'
            ? 'This account has been suspended. Please contact administration.'
            : 'Account activation is pending.',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission to perform this action.' });
    }
    next();
  };
}

module.exports = {
  signAuthToken,
  getAuthCookieOptions,
  requireAuth,
  requireRole,
};
