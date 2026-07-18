import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Menu, X, Sun, Moon } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { isAuthenticated, theme, toggleTheme } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '#features', label: 'Features' },
    { href: '#how-it-works', label: 'How It Works' },
    { href: '#pricing', label: 'Pricing' },
    { href: '#faq', label: 'FAQ' },
  ];

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-slate-950/80 backdrop-blur-md border-b border-slate-900 py-3' 
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Brand Brand */}
        <Link to="/" className="flex items-center gap-2">
          <ShieldCheck className="h-8 w-8 text-primary glow-primary" />
          <span className="font-extrabold text-xl tracking-tight text-white">
            TruthLens <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">AI</span>
          </span>
        </Link>

        {/* Desktop Menu */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a 
              key={link.href} 
              href={link.href} 
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action buttons */}
        <div className="hidden md:flex items-center gap-4">
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-800 text-slate-300 hover:text-white"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {isAuthenticated ? (
            <button 
              onClick={() => navigate('/dashboard')}
              className="bg-primary text-white px-5 py-2 rounded-xl text-sm font-bold glow-primary hover:bg-blue-700 transition-all duration-300"
            >
              Go to Dashboard
            </button>
          ) : (
            <>
              <button 
                onClick={() => navigate('/login')}
                className="text-sm font-semibold text-slate-300 hover:text-white"
              >
                Sign In
              </button>
              <button 
                onClick={() => navigate('/register')}
                className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white px-5 py-2 rounded-xl text-sm font-bold glow-primary transition-all"
              >
                Register Free
              </button>
            </>
          )}
        </div>

        {/* Mobile Hamburger toggle */}
        <div className="flex md:hidden items-center gap-3">
          <button 
            onClick={toggleTheme} 
            className="p-1.5 rounded-lg border border-slate-800 text-slate-300"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)} 
            className="text-slate-300 hover:text-white"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-slate-950 border-b border-slate-900 py-6 px-6 shadow-2xl flex flex-col gap-5">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <a 
                key={link.href} 
                href={link.href} 
                onClick={() => setIsMenuOpen(false)}
                className="text-base font-semibold text-slate-300 hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </div>

          <hr className="border-slate-900" />

          <div className="flex flex-col gap-3">
            {isAuthenticated ? (
              <button 
                onClick={() => { setIsMenuOpen(false); navigate('/dashboard'); }}
                className="w-full bg-primary text-white py-3 rounded-xl font-bold glow-primary text-center"
              >
                Go to Dashboard
              </button>
            ) : (
              <>
                <button 
                  onClick={() => { setIsMenuOpen(false); navigate('/login'); }}
                  className="w-full border border-slate-800 text-slate-300 py-3 rounded-xl font-bold text-center"
                >
                  Sign In
                </button>
                <button 
                  onClick={() => { setIsMenuOpen(false); navigate('/register'); }}
                  className="w-full bg-gradient-to-r from-primary to-secondary text-white py-3 rounded-xl font-bold text-center"
                >
                  Register Free
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
export default Navbar;
