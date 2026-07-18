import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  UploadCloud, 
  FileCheck, 
  Settings, 
  LogOut, 
  Menu, 
  Sun, 
  Moon,
  ShieldCheck,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user, logout, theme, toggleTheme, isAdmin } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/upload', label: 'Upload Center', icon: UploadCloud },
    { path: '/cases', label: 'Case Management', icon: FileCheck },
  ];

  if (isAdmin) {
    navItems.push({ path: '/admin', label: 'Admin Console', icon: Settings });
  }

  return (
    <aside 
      className={`h-screen bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col justify-between text-slate-300 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Brand Logo */}
      <div>
        <div className="p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-primary shrink-0" />
            {!isCollapsed && (
              <span className="font-extrabold text-lg bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                TruthLens AI
              </span>
            )}
          </div>
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)} 
            className="p-1 rounded-lg hover:bg-slate-800 hidden md:block text-slate-400 hover:text-slate-100"
          >
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-primary text-white font-semibold glow-primary' 
                      : 'hover:bg-slate-800/60 hover:text-slate-100'
                  }`
                }
              >
                <Icon size={20} className="shrink-0" />
                {!isCollapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer controls & Profile */}
      <div className="p-4 border-t border-slate-800 space-y-4">
        {/* Dark/Light mode selector */}
        <button
          onClick={toggleTheme}
          className="flex items-center justify-center gap-3 w-full py-2.5 rounded-xl border border-slate-800 hover:bg-slate-800 text-sm font-medium"
        >
          {theme === 'dark' ? (
            <>
              <Sun size={18} className="text-amber-500" />
              {!isCollapsed && <span>Light Mode</span>}
            </>
          ) : (
            <>
              <Moon size={18} className="text-cyan-400" />
              {!isCollapsed && <span>Dark Mode</span>}
            </>
          )}
        </button>

        {/* User Card */}
        {user && (
          <div className="flex items-center justify-between gap-3 p-2 bg-slate-950/40 border border-slate-800/40 rounded-xl">
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </div>
              {!isCollapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-200 truncate">{user.name}</p>
                  <p className="text-[10px] text-slate-500 font-semibold">{user.role}</p>
                </div>
              )}
            </div>
            
            {!isCollapsed && (
              <button 
                onClick={handleLogout}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors"
                title="Logout Session"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
export default Sidebar;
