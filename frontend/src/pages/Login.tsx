import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isExpired = searchParams.get('expired') === 'true';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password credentials.');
      return;
    }

    try {
      setError('');
      setLoading(true);
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Incorrect email or password credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-[420px] relative z-10 space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2">
            <ShieldCheck className="h-10 w-10 text-primary glow-primary" />
            <span className="font-extrabold text-2xl tracking-tight text-white">TruthLens AI</span>
          </Link>
          <h2 className="text-xl font-bold text-slate-100">Sign In to Dashboard</h2>
          <p className="text-slate-400 text-xs">Enter your security credentials to access cases</p>
        </div>

        <div className="glass-panel p-8 border-slate-800/80 shadow-2xl">
          {isExpired && (
            <div className="mb-4 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 px-3 py-2 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle size={14} />
              <span>Session expired. Please sign in again.</span>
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
                  placeholder="analyst@truthlens.ai"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-primary"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-400">Account Password</label>
                <Link to="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-10 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-primary"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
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
                'Access Account'
              )}
            </button>
          </form>

          {/* Dev hints block */}
          <div className="mt-6 pt-4 border-t border-slate-900 text-[10px] text-slate-500 space-y-1 font-mono">
            <p className="font-bold uppercase text-slate-400">Sandbox Credentials:</p>
            <p>Admin: admin@truthlens.ai / password123</p>
            <p>Analyst: analyst@truthlens.ai / password123</p>
          </div>
        </div>

        <div className="text-center text-xs text-slate-500">
          <span>Don't have a secure token? </span>
          <Link to="/register" className="text-primary hover:underline font-semibold">Register Free</Link>
        </div>
      </div>
    </div>
  );
};
export default Login;
