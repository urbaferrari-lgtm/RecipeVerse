import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChefHat, Sparkles, ArrowRight, KeyRound } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

type AuthMode = 'login' | 'register' | 'forgot';

export function AuthPage() {
  const navigate = useNavigate();
  const { login, register, setUserData } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [previewResetCode, setPreviewResetCode] = useState<string | null>(null);
  const [resetRequested, setResetRequested] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        showToast('Welcome back to your cookbook!');
        navigate('/cookbook');
      } else if (mode === 'register') {
        await register(name, email, password);
        showToast('Account created! Your personal cookbook is ready.');
        navigate('/cookbook');
      } else if (mode === 'forgot') {
        if (!resetRequested) {
          const res = await authApi.forgotPassword(email);
          setResetRequested(true);
          if (res.previewResetCode) setPreviewResetCode(res.previewResetCode);
          showToast(res.message, 'info');
        } else {
          const res = await authApi.resetPassword({
            email,
            resetCode,
            newPassword: password,
          });
          localStorage.setItem('recipeverse_token', res.token);
          setUserData(res.user);
          showToast('Password updated and signed in!');
          navigate('/cookbook');
        }
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Authentication failed. Please check your details.';
      showToast(msg, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoLogin = async () => {
    setBusy(true);
    try {
      await login('chef@recipeverse.ai', 'Demo@1234');
      showToast('Signed in as Demo Chef (Ananya Sharma)!');
      navigate('/cookbook');
    } catch {
      showToast('Could not sign into demo account.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="rounded-[2rem] bg-[#FFFDF9] p-8 shadow-xl border border-[#E5D9C8] space-y-6">
        <div className="text-center space-y-2">
          <span className="w-12 h-12 rounded-2xl bg-[#1B4332] text-[#F4845F] flex items-center justify-center mx-auto">
            {mode === 'forgot' ? <KeyRound className="w-6 h-6" /> : <ChefHat className="w-6 h-6" />}
          </span>
          <h1 className="font-display text-3xl font-bold text-[#1B4332]">
            {mode === 'login'
              ? 'Welcome Back'
              : mode === 'register'
              ? 'Create Your Cookbook'
              : 'Reset Password'}
          </h1>
          <p className="text-xs text-[#5B6860]">
            Save favorites, plan weekly meals, and sync your smart shopping list.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#FAF6F0] border border-[#E5D9C8]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setResetRequested(false);
            }}
            className={`py-2 rounded-full text-xs font-bold transition ${
              mode === 'login' ? 'bg-[#1B4332] text-white' : 'text-[#5B6860]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setResetRequested(false);
            }}
            className={`py-2 rounded-full text-xs font-bold transition ${
              mode === 'register' ? 'bg-[#1B4332] text-white' : 'text-[#5B6860]'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-[#5B6860] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ananya Sharma"
                className="w-full px-4 py-3 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#5B6860] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm"
            />
          </div>

          {mode === 'forgot' && resetRequested && (
            <div className="space-y-2">
              {previewResetCode && (
                <p className="text-xs rounded-xl bg-[#E6F0EB] text-[#1B4332] p-2.5 font-mono">
                  Dev Reset Code: <strong>{previewResetCode}</strong>
                </p>
              )}
              <label className="block text-xs font-bold text-[#5B6860] mb-1">
                6-Character Reset Code
              </label>
              <input
                type="text"
                required
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                placeholder="Enter reset code"
                className="w-full px-4 py-3 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm font-mono uppercase"
              />
            </div>
          )}

          {(mode !== 'forgot' || resetRequested) && (
            <div>
              <label className="block text-xs font-bold text-[#5B6860] mb-1">
                {mode === 'forgot' ? 'New Password' : 'Password'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3.5 rounded-full bg-[#E85D3F] hover:bg-[#D1492D] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition"
          >
            {busy
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : resetRequested
              ? 'Confirm New Password'
              : 'Send Reset Code'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between text-xs pt-1">
          {mode !== 'forgot' ? (
            <button
              type="button"
              onClick={() => setMode('forgot')}
              className="text-[#5B6860] hover:text-[#1B4332] font-semibold"
            >
              Forgot password?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setResetRequested(false);
              }}
              className="text-[#5B6860] hover:text-[#1B4332] font-semibold"
            >
              Back to Sign In
            </button>
          )}
        </div>

        <div className="pt-4 border-t border-[#F2EAE0] space-y-2.5">
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={busy}
            className="w-full py-3 px-4 rounded-2xl bg-[#E6F0EB] hover:bg-[#d5e7dd] text-[#1B4332] text-xs font-bold flex items-center justify-center gap-2 transition"
          >
            <Sparkles className="w-4 h-4 text-[#E85D3F]" />
            Try Instant Demo Account (chef@recipeverse.ai)
          </button>
        </div>
      </div>
    </div>
  );
}
