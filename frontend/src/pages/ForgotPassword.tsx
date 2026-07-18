import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Mail, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';

export const ForgotPassword: React.FC = () => {
  const { forgotPassword } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address.');
      return;
    }

    try {
      setError('');
      setSuccess('');
      setLoading(true);
      const msg = await forgotPassword(email);
      setSuccess(msg);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Reset failed. Verify that the email is correct.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-[420px] relative z-10 space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2">
            <ShieldCheck className="h-10 w-10 text-primary glow-primary" />
            <span className="font-extrabold text-2xl tracking-tight text-white">TruthLens AI</span>
          </Link>
          <h2 className="text-xl font-bold text-slate-100">Forgot Credentials?</h2>
          <p className="text-slate-400 text-xs">Request password recovery details for your sandbox</p>
        </div>

        <div className="glass-panel p-8 border-slate-800/80 shadow-2xl">
          {success && (
            <div className="mb-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-xs flex flex-col gap-2">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle size={14} />
                <span>Reset Dispatched</span>
              </div>
              <span>{success}</span>
              <span className="font-semibold text-slate-300 mt-2">
                Tip: In sandbox mode, you can call the reset API directly or use email admin@truthlens.ai.
              </span>
            </div>
          )}

          {error && (
            <div className="mb-4 bg-red-500/10 border border-red-500/20 text-red-500 px-3 py-2 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle size={14} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">Security Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="officer@truthlens.ai"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-primary"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-blue-700 text-white py-3 rounded-xl text-sm font-bold glow-primary transition-all duration-300 flex items-center justify-center"
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Request Reset Instructions'
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-900 flex justify-center">
            <Link to="/login" className="text-xs text-slate-400 hover:text-white flex items-center gap-2 font-semibold">
              <ArrowLeft size={14} />
              <span>Back to Login</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ForgotPassword;
