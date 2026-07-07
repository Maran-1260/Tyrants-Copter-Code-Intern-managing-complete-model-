import React, { useState } from 'react';
import { 
  KeyRound, 
  Mail, 
  Lock, 
  UserSquare2, 
  Sparkles, 
  Info,
  ShieldAlert,
  Loader2,
  ChevronRight
} from 'lucide-react';
import { User } from '../types.js';

interface LoginFormProps {
  onLoginSuccess: (token: string, user: User) => void;
  onGoToRegister: () => void;
  initialEmail?: string;
  initialPassword?: string;
}

export default function LoginForm({ onLoginSuccess, onGoToRegister, initialEmail = '', initialPassword = '' }: LoginFormProps) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState(initialPassword);
  const [activeTab, setActiveTab] = useState<'student' | 'hr' | 'admin'>('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Pre-configured accounts for streamlined preview verification
  const PRESETS = {
    student: { email: 'student@internship.com', pass: 'student123' },
    hr: { email: 'hr@internship.com', pass: 'hr123' },
    admin: { email: 'admin@internship.com', pass: 'admin123' },
  };

  const handleApplyPreset = (role: 'student' | 'hr' | 'admin') => {
    setActiveTab(role);
    setEmail(PRESETS[role].email);
    setPassword(PRESETS[role].pass);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please provide both your email address and password.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed. Please verify credentials.');
      }

      // Success
      onLoginSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message || 'Login request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 overflow-hidden text-white" id="login-form-card">
      <div className="bg-white/5 border-b border-white/10 p-6 text-center space-y-1 relative">
        <div className="absolute top-3 right-3 flex items-center gap-1 text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded text-emerald-300 border border-emerald-500/20">
          <Sparkles className="w-3 h-3 text-emerald-400" />
          <span>H2 Cohort Active</span>
        </div>
        <div className="inline-flex items-center justify-center w-12 h-12 bg-white/10 rounded-xl mb-1">
          <KeyRound className="w-6 h-6 text-emerald-400" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-white">Portal Workspace Login</h2>
        <p className="text-slate-300 text-xs">Access your bootcamp tracker, evaluations or directory</p>
      </div>

      {/* Preset Fast Credentials Selectors */}
      <div className="bg-white/5 border-b border-white/10 p-4 space-y-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Demo Account Credentials:</span>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleApplyPreset('student')}
            className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition cursor-pointer text-center ${
              activeTab === 'student' && email === PRESETS.student.email
                ? 'bg-emerald-500 text-slate-950 border-emerald-500 shadow-md shadow-emerald-500/20'
                : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
            }`}
          >
            Student Account
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset('hr')}
            className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition cursor-pointer text-center ${
              activeTab === 'hr' && email === PRESETS.hr.email
                ? 'bg-emerald-500 text-slate-950 border-emerald-500 shadow-md shadow-emerald-500/20'
                : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
            }`}
          >
            HR Lead
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset('admin')}
            className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition cursor-pointer text-center ${
              activeTab === 'admin' && email === PRESETS.admin.email
                ? 'bg-emerald-500 text-slate-950 border-emerald-500 shadow-md shadow-emerald-500/20'
                : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
            }`}
          >
            System Admin
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {error && (
          <div className="bg-rose-500/10 border-l-4 border-rose-500 p-3.5 rounded text-xs text-rose-300 flex items-start gap-2" id="login-error">
            <ShieldAlert className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                placeholder="e.g. name@internship.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition"
                id="login-input-email"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Password</label>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition"
                id="login-input-password"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-500/30 text-slate-950 rounded-xl text-sm font-extrabold shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 transition cursor-pointer"
          id="btn-login-submit"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Authenticating session...
            </>
          ) : (
            <>
              Access Personal Portal
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>

        <div className="flex items-center gap-2 text-xs bg-white/5 p-3 rounded-xl border border-white/10 text-slate-300">
          <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p>
            Students who completed registration can instantly use their 
            <span className="font-semibold text-white"> temporary password</span> shown at submission.
          </p>
        </div>

        <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <span>Apply for Bootcamp or Internship:</span>
          <button
            type="button"
            onClick={onGoToRegister}
            className="font-bold text-emerald-400 hover:text-emerald-300 transition cursor-pointer"
          >
            Submit Application Form
          </button>
        </div>
      </form>
    </div>
  );
}
