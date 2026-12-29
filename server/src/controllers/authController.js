const bcrypt = require('bcryptjs');
const env = require('../config/env');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const { signAuthToken, getAuthCookieOptions } = require('../middleware/auth');
const { issueCsrfToken } = require('../middleware/csrf');
const { generateSecureToken, hashToken } = require('../utils/tokens');
const { recordAudit } = require('../services/auditService');
const {
  loginSchema,
  activateAccountSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require('../validators/schemas');

async function getCsrf(req, res) {
  const token = issueCsrfToken(res);
  res.json({ csrfToken: token });
}

async function login(req, res, next) {
  try {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email.toLowerCase() });

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const passwordValid = await bcrypt.compare(data.password, user.passwordHash);
    if (!passwordValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        error: 'Your account has been suspended. Please contact institute administration.',
      });
    }

    if (user.status === 'pending') {
      return res.status(403).json({
        error: 'Your account is not activated yet. Please use your activation link first.',
      });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signAuthToken(user);
    res.cookie(env.cookieName, token, getAuthCookieOptions());
    const csrfToken = issueCsrfToken(res);

    let studentProfile = null;
    if (user.role === 'student') {
      studentProfile = await StudentProfile.findOne({ userId: user._id })
        .populate('enrolledProgrammes', 'title slug category')
        .lean();
    }

    await recordAudit({
      req,
      actor: user,
      action: 'auth.login',
      targetType: 'User',
      targetId: user._id,
    });

    res.json({
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
      },
      studentProfile,
      csrfToken,
    });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res) {
  res.clearCookie(env.cookieName, { path: '/' });
  res.clearCookie(env.csrfCookieName, { path: '/' });
  res.json({ message: 'Signed out successfully.' });
}

async function me(req, res, next) {
  try {
    const csrfToken = req.cookies?.[env.csrfCookieName] || issueCsrfToken(res);
    let studentProfile = null;
    if (req.user.role === 'student') {
      studentProfile = await StudentProfile.findOne({ userId: req.user._id })
        .populate('enrolledProgrammes', 'title slug category')
        .lean();
    }
    res.json({
      user: req.user,
      studentProfile,
      csrfToken,
    });
  } catch (err) {
    next(err);
  }
}

async function activateAccount(req, res, next) {
  try {
    const data = activateAccountSchema.parse(req.body);
    const tokenHash = hashToken(data.token);

    const user = await User.findOne({
      activationTokenHash: tokenHash,
      activationExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        error: 'Activation link is invalid or has expired. Please request a new link from admissions.',
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ error: 'This account is suspended.' });
    }

    user.passwordHash = await bcrypt.hash(data.password, 10);
    user.status = 'active';
    user.activationTokenHash = null;
    user.activationExpiresAt = null;
    await user.save();

    if (user.role === 'student') {
      await StudentProfile.findOneAndUpdate(
        { userId: user._id },
        { status: 'active' }
      );
    }

    await recordAudit({
      req,
      actor: user,
      action: 'auth.activate',
      targetType: 'User',
      targetId: user._id,
    });

    res.json({ message: 'Your account has been activated. You can now sign in.' });
  } catch (err) {
    next(err);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const data = forgotPasswordSchema.parse(req.body);
    const user = await User.findOne({ email: data.email.toLowerCase(), status: 'active' });

    if (user) {
      const rawToken = generateSecureToken();
      user.resetTokenHash = hashToken(rawToken);
      user.resetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      if (env.nodeEnv !== 'production' && env.nodeEnv !== 'test') {
        console.log(
          `[Auth] Password reset link for ${user.email}: ${env.clientOrigin}/reset-password?token=${rawToken}`
        );
      }

      await recordAudit({
        req,
        actor: user,
        action: 'auth.forgot_password',
        targetType: 'User',
        targetId: user._id,
      });
    }

    res.json({
      message:
        'If an active account matches that email address, password reset instructions have been sent.',
    });
  } catch (err) {
    next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const data = resetPasswordSchema.parse(req.body);
    const tokenHash = hashToken(data.token);

    const user = await User.findOne({
      resetTokenHash: tokenHash,
      resetExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        error: 'Password reset link is invalid or has expired.',
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ error: 'This account is suspended.' });
    }

    user.passwordHash = await bcrypt.hash(data.password, 10);
    user.resetTokenHash = null;
    user.resetExpiresAt = null;
    await user.save();

    await recordAudit({
      req,
      actor: user,
      action: 'auth.reset_password',
      targetType: 'User',
      targetId: user._id,
    });

    res.json({ message: 'Password updated successfully. You may now sign in.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCsrf,
  login,
  logout,
  me,
  activateAccount,
  forgotPassword,
  resetPassword,
};
