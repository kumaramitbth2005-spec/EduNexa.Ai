import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { GraduationCap, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Compass } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const { login, continueAsGuest } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleGuestLogin = async () => {
    try {
      setGuestLoading(true);
      await continueAsGuest();
      toast.success('Welcome! Exploring EduNexa in Guest Mode.');
      navigate('/explore', { replace: true });
    } catch {
      toast.error('Unable to start guest session right now. Please try again.');
    } finally {
      setGuestLoading(false);
    }
  };

  const from = location.state?.from || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both your email and password.');
      return;
    }

    try {
      setLoading(true);
      const res = await login(email.trim(), password);

      // If email is not yet verified -> redirect to verify email
      if (res.requiresEmailVerification) {
        toast.error('Email verification required. Code sent to your inbox.');
        navigate('/verify-email', {
          state: { email: res.email || email.trim(), from },
        });
        return;
      }

      // If two-step login OTP required -> redirect to verify login OTP
      if (res.requiresLoginOtp) {
        toast.success('Security code sent to your registered Gmail address.');
        navigate('/verify-login', {
          state: {
            email: res.email || email.trim(),
            tempToken: res.tempToken,
            from,
          },
        });
        return;
      }

      // If session immediately active
      toast.success(`Welcome back, ${res.user?.name || 'Student'}!`);
      if (from?.pathname) {
        navigate(from.pathname + (from.search || ''), { replace: true });
      } else if (res.user?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (res.user?.role === 'teacher') {
        navigate('/teacher', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      // Check if server indicated unverified account in error response
      if (err.response?.data?.requiresEmailVerification) {
        toast.error(err.response.data.message || 'Please verify your email address to continue.');
        navigate('/verify-email', {
          state: { email: err.response.data.email || email.trim(), from },
        });
        return;
      }
      let errMsg = err.response?.data?.message;
      if (!errMsg) {
        if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
          errMsg = 'Server is starting up (cloud cold start). Please try again in 5 seconds.';
        } else if (err.message === 'Network Error') {
          errMsg = 'Cannot connect to EduNexa server. Please check your network or server status.';
        } else {
          errMsg = err.message || 'Login failed. Please check your credentials.';
        }
      }
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950">
      <div className="card w-full max-w-md p-8 shadow-2xl border border-gray-100 dark:border-gray-800 backdrop-blur-xl">
        {/* Brand */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-11 h-11 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
              EduNexa
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sign In to EduNexa</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Access your AI learning studio, courses, and certifications
          </p>
        </div>

        {/* Security Banner */}
        <div className="mb-6 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/50 flex items-center gap-2.5 text-xs text-indigo-800 dark:text-indigo-300">
          <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
          <span>Protected with two-step Gmail OTP verification for account security.</span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Registered Email</label>
            <div className="relative">
              <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@gmail.com"
                className="input pl-10"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="label !mb-0">Password</label>
              <Link to="/forgot-password" className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input pl-10 pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2 shadow-lg shadow-primary-500/25 mt-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Verifying Credentials...</span>
              </>
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Guest Mode Option */}
        <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-800">
          <button
            type="button"
            onClick={handleGuestLogin}
            disabled={loading || guestLoading}
            className="w-full py-2.5 px-4 rounded-xl border border-purple-200 dark:border-purple-800/70 bg-purple-50/70 dark:bg-purple-950/30 hover:bg-purple-100/80 dark:hover:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {guestLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
                <span>Starting Guest Session...</span>
              </>
            ) : (
              <>
                <Compass className="w-4 h-4" />
                <span>Explore EduNexa as Guest</span>
              </>
            )}
          </button>
          <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-2">
            Discover courses and explore learning features without creating an account.
          </p>
        </div>

        {/* Footer */}
        <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-800 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Don't have an EduNexa account yet?{' '}
            <Link to="/register" className="font-semibold text-primary-600 dark:text-primary-400 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
