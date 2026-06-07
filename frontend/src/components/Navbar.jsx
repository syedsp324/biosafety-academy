import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { Search, Bell, LogOut, Shield } from 'lucide-react';
import * as Avatar from '@radix-ui/react-avatar';

const Navbar = ({ setCmdkOpen }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard': return 'Dashboard';
      case '/training': return 'Training Modules';
      case '/quiz': return 'Knowledge Assessment';
      case '/simulator': return 'AI Emergency Simulator';
      case '/classifier': return 'BSL Risk Classifier';
      case '/protocols': return 'Protocol Library';
      case '/peer-review': return 'Peer Review System';
      case '/results': return 'My Results & Analytics';
      case '/certificate': return 'Credentials & Certificate';
      case '/admin': return 'Academic Administrator Panel';
      case '/settings': return 'Account Settings';
      default: return 'BioSafe Academy';
    }
  };

  if (!user) return null;

  const initials = user.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'YN';

  return (
    <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-bg-surface)]/80 backdrop-blur-md px-6">
      {/* Title & Role */}
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-display font-bold text-[var(--color-text-primary)] md:text-xl">{getPageTitle()}</h2>
        {user.isAdmin && (
          <span className="hidden md:inline-flex items-center gap-1 bg-[var(--color-red-dim)] border border-[rgba(255,71,87,0.2)] text-[var(--color-red)] text-xs font-mono font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            <Shield size={12} /> Staff
          </span>
        )}
      </div>

      {/* Global Actions */}
      <div className="flex items-center gap-4">
        {/* Search Input Bar (triggers cmd+k palette) */}
        <button
          onClick={() => setCmdkOpen(true)}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-elevated)] hover:bg-[var(--color-bg-overlay)] text-[var(--color-text-secondary)] transition-colors w-48 text-left text-xs font-mono"
        >
          <Search size={14} />
          <span>Search...</span>
          <span className="ml-auto bg-[var(--color-bg-surface)] px-1 py-0.2 rounded border border-[var(--color-border-strong)] text-[10px]">Ctrl+K</span>
        </button>

        {/* Notifications */}
        <button className="relative p-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] transition-colors">
          <Bell size={16} />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-[var(--color-teal)] rounded-full"></span>
        </button>

        {/* User Card */}
        <div className="flex items-center gap-3">
          <div className="hidden text-right md:block">
            <p className="text-xs font-bold text-[var(--color-text-primary)] leading-tight">{user.name}</p>
            <p className="text-[10px] text-[var(--color-text-secondary)] font-mono font-bold">{user.department}</p>
          </div>
          <Link to="/settings">
            <Avatar.Root className="w-9 h-9 rounded-full bg-[var(--color-teal-dim)] border border-[rgba(0,212,170,0.15)] flex items-center justify-center font-mono font-bold text-sm text-[var(--color-teal)] shrink-0 overflow-hidden select-none hover:bg-[rgba(0,212,170,0.2)] transition-colors">
              <Avatar.Fallback>{initials}</Avatar.Fallback>
            </Avatar.Root>
          </Link>
        </div>

        {/* Log Out */}
        <button
          onClick={logout}
          title="Sign Out"
          className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] hover:bg-[var(--color-red-dim)] hover:border-[rgba(255,71,87,0.3)] text-[var(--color-text-secondary)] hover:text-[var(--color-red)] transition-all cursor-pointer"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
