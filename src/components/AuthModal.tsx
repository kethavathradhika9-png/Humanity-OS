import React, { useState } from 'react';
import { X, ShieldCheck, ArrowRight, UserCheck } from 'lucide-react';
import { loginLocalAccount, registerLocalAccount } from '../lib/storage';
import type { WorkspaceState } from '../types/humanity';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'register' | 'login';
  onClose: () => void;
  onAuthenticated: (state: WorkspaceState) => void;
  onContinueGuest: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'register',
  onClose,
  onAuthenticated,
  onContinueGuest,
}) => {
  const [mode, setMode] = useState<'register' | 'login'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await registerLocalAccount({ name, email, password, role, organization, location });
        if (!res.ok) {
          setError(res.error);
        } else {
          onAuthenticated(res.state);
        }
      } else {
        const res = await loginLocalAccount(email, password);
        if (!res.ok) {
          setError(res.error);
        } else {
          onAuthenticated(res.state);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070C17]/65 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="flex items-start justify-between p-6 border-b border-slate-200">
          <div>
            <h2 id="auth-modal-title" className="text-xl font-bold tracking-tight text-[#0B1220]">
              {mode === 'register' ? 'Create your workspace' : 'Sign in to workspace'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Free for everyone. No subscriptions or hidden paywalls.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 text-slate-500 hover:text-[#0B1220] hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'register' ? 'bg-white text-[#0B1220] shadow-sm' : 'text-slate-600 hover:text-[#0B1220]'
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'login' ? 'bg-white text-[#0B1220] shadow-sm' : 'text-slate-600 hover:text-[#0B1220]'
              }`}
            >
              Sign in
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-800 mb-1.5" htmlFor="auth-name">
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-[#0B1220] focus:border-blue-600 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1.5" htmlFor="auth-email">
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-[#0B1220] focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1.5" htmlFor="auth-password">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-[#0B1220] focus:border-blue-600 focus:outline-none"
              />
            </div>

            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-800 mb-1.5" htmlFor="auth-role">
                    Current role
                  </label>
                  <input
                    id="auth-role"
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Student, Engineer, etc."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-[#0B1220] focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-800 mb-1.5" htmlFor="auth-loc">
                    City / Region
                  </label>
                  <input
                    id="auth-loc"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Hyderabad, India"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-[#0B1220] focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-800 mb-1.5" htmlFor="auth-org">
                  School, organization, or community (optional)
                </label>
                <input
                  id="auth-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-[#0B1220] focus:border-blue-600 focus:outline-none"
                />
              </div>
            )}

            {error && (
              <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-sm text-red-800" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <span>{loading ? 'Processing...' : mode === 'register' ? 'Create Local Workspace' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-slate-200">
            <button
              type="button"
              onClick={onContinueGuest}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 border border-slate-300 hover:bg-slate-50 text-[#0B1220] text-sm font-medium rounded-lg transition-colors"
            >
              <UserCheck className="w-4 h-4 text-slate-600" />
              <span>Explore Demo Workspace Without Registering</span>
            </button>
          </div>

          <div className="mt-4 flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
            <span>
              Your credentials are hashed with PBKDF2-SHA256 and your workspace is stored locally inside this browser. Export or delete your data anytime from Privacy Settings.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
