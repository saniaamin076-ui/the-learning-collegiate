import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, CheckCircle2, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import PageBanner from '../../components/PageBanner';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performLogin = async (loginEmail, loginPassword) => {
    setError('');
    setLoading(true);
    try {
      const res = await login(loginEmail.trim(), loginPassword);
      if (res.user.role === 'student') {
        navigate('/student');
      } else if (res.user.role === 'admin' || res.user.role === 'super_admin') {
        navigate('/admin');
      } else {
        setError('Teacher portal UI is not enabled yet. Please contact an administrator.');
      }
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  return (
    <div>
      <PageBanner
        badge="Student & Staff Portal"
        icon={Lock}
        title="Portal Sign In"
        subtitle="Sign in with your verified Student or Staff account to access assigned classes, resources, and institute tools."
        maxWidth="max-w-5xl"
      />
      <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="tlc-card border-t-4 border-t-[#142B4A] p-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#142B4A] p-2.5 text-[#E7B64A]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#142B4A]">Account Sign In</h2>
              <p className="text-xs text-[#667085]">Student &amp; Staff Accounts</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="loginEmail" className="tlc-label">
                Email Address
              </label>
              <input
                id="loginEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="tlc-input"
              />
            </div>
            <div>
              <label htmlFor="loginPassword" className="tlc-label">
                Password
              </label>
              <input
                id="loginPassword"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="tlc-input"
              />
            </div>
            <button type="submit" disabled={loading} className="tlc-btn-primary w-full py-3">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-xs font-medium text-[#2463A6]">
            <Link to="/forgot-password" className="hover:underline">
              Forgot password?
            </Link>
            <Link to="/activate" className="hover:underline">
              Have an activation link?
            </Link>
          </div>

          {import.meta.env.DEV && (
            <div className="mt-6 rounded-2xl border border-[#E4EAF1] bg-[#F7F9FC] p-4 text-xs">
              <p className="font-bold text-[#142B4A]">
                Development Demo Accounts (1-Click Sign In)
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    const demoEmail = 'admin@learningcollegiate.edu.pk';
                    const demoPass = 'Admin#2026!';
                    setEmail(demoEmail);
                    setPassword(demoPass);
                    performLogin(demoEmail, demoPass);
                  }}
                  className="rounded-lg border border-[#D7E0EB] bg-white px-3 py-2 font-semibold text-[#142B4A] transition hover:border-[#2463A6] hover:text-[#2463A6] disabled:opacity-60"
                >
                  Fill Admin Login
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    const demoEmail = 'student@learningcollegiate.edu.pk';
                    const demoPass = 'Student#2026!';
                    setEmail(demoEmail);
                    setPassword(demoPass);
                    performLogin(demoEmail, demoPass);
                  }}
                  className="rounded-lg border border-[#D7E0EB] bg-white px-3 py-2 font-semibold text-[#142B4A] transition hover:border-[#2463A6] hover:text-[#2463A6] disabled:opacity-60"
                >
                  Fill Student Login
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ActivateAccountPage() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/activate', { token, password });
      setSuccess(res.message);
    } catch (err) {
      setError(err.message || 'Activation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="tlc-card border-t-4 border-t-[#E7B64A] p-8">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#142B4A] p-2.5 text-[#E7B64A]">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#142B4A]">Activate Student Account</h1>
            <p className="text-xs text-[#667085]">Set your personal portal password</p>
          </div>
        </div>

        {success ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-[#21845A]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{success}</span>
            </div>
            <Link to="/login" className="tlc-btn-primary w-full py-3">
              Proceed to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}
            <div>
              <label className="tlc-label">Activation Token</label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste your activation token"
                className="tlc-input font-mono"
              />
            </div>
            <div>
              <label className="tlc-label">New Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="tlc-input"
              />
            </div>
            <div>
              <label className="tlc-label">Confirm Password</label>
              <input
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="tlc-input"
              />
            </div>
            <button type="submit" disabled={loading} className="tlc-btn-primary w-full py-3">
              {loading ? 'Activating...' : 'Activate Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.message);
    } catch (err) {
      setError(err.message || 'Unable to process request right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="tlc-card border-t-4 border-t-[#2463A6] p-8">
        <h1 className="text-xl font-bold text-[#142B4A]">Reset Password</h1>
        <p className="mt-1 text-xs text-[#667085]">
          Enter your registered email address to request a password reset link.
        </p>

        {message ? (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-[#21845A]">
            {message}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="forgotEmail" className="tlc-label">
                Email Address
              </label>
              <input
                id="forgotEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="tlc-input"
              />
            </div>
            <button type="submit" disabled={loading} className="tlc-btn-primary w-full py-3">
              {loading ? 'Sending...' : 'Request Reset Link'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') || '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', { token, password });
      setMessage(res.message);
    } catch (err) {
      setError(err.message || 'Could not reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="tlc-card border-t-4 border-t-[#142B4A] p-8">
        <h1 className="text-xl font-bold text-[#142B4A]">Set New Password</h1>
        {message ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-[#21845A]">
              {message}
            </div>
            <Link to="/login" className="tlc-btn-primary w-full py-3">
              Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                {error}
              </div>
            )}
            <div>
              <label className="tlc-label">Reset Token</label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Reset token"
                className="tlc-input font-mono"
              />
            </div>
            <div>
              <label className="tlc-label">New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New password (min 8 characters)"
                className="tlc-input"
              />
            </div>
            <button type="submit" disabled={loading} className="tlc-btn-primary w-full py-3">
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
