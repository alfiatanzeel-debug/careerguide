import React, { useState } from 'react';
import { X, ArrowRight, UserCheck } from 'lucide-react';
import { useCareer } from '../context/CareerContext';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  onClose,
}) => {
  const { loginDemo, loginWithEmail, registerStudent } = useCareer();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('maya.lin@uw.edu');
  const [password, setPassword] = useState('student-demo');
  const [fullName, setFullName] = useState('');
  const [university, setUniversity] = useState('');
  const [major, setMajor] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid student email address.');
      return;
    }

    if (mode === 'login') {
      if (!password.trim()) {
        setError('Please enter a password (any demo password works).');
        return;
      }
      loginWithEmail(email);
      onClose();
      return;
    }

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    registerStudent(fullName.trim(), email.trim(), university.trim(), major.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="auth-modal-title" className="text-xl font-bold text-[#1E293B]">
              {mode === 'login' ? 'Sign in to CareerOS' : 'Create student workspace'}
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Local browser demo account — your progress stays saved automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#1E293B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg bg-[#F8FAFC] p-1 border border-[#E2E8F0]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-md py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
              mode === 'login'
                ? 'bg-white text-[#1E293B] shadow-xs'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setEmail('');
              setError('');
            }}
            className={`rounded-md py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
              mode === 'register'
                ? 'bg-white text-[#1E293B] shadow-xs'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-sm font-medium text-[#1E293B]">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jordan Rivera"
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#1E293B]">Student Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>

          {mode === 'register' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-[#1E293B]">University</label>
                <input
                  type="text"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  placeholder="State University"
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1E293B]">Major</label>
                <input
                  type="text"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  placeholder="Computer Science"
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-[#1E293B]">Demo Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
              />
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 border border-red-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4338CA]"
          >
            <span>{mode === 'login' ? 'Continue to Workspace' : 'Create Student Workspace'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-5 border-t border-[#E2E8F0] pt-4">
          <button
            type="button"
            onClick={() => {
              loginDemo();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#EFF6FF] px-4 py-2.5 text-sm font-medium text-[#1E293B] transition-colors hover:border-[#4F46E5]/40 hover:bg-[#F5F3FF]"
          >
            <UserCheck className="h-4 w-4 text-[#4F46E5]" />
            <span>Load Pre-Populated Demo Student (Maya Lin)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
