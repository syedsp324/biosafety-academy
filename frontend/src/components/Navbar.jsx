import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard': return 'Dashboard';
      case '/training': return 'Training Modules';
      case '/quiz': return 'Knowledge Assessment';
      case '/simulator': return 'AI Emergency Simulator';
      case '/classifier': return 'BSL Risk Classifier';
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
    <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b border-biosafe-border bg-white/80 backdrop-blur-md px-6">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-bold text-biosafe-text md:text-xl font-space">{getPageTitle()}</h2>
        {user.isAdmin && (
          <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-biosafe-red-light px-2.5 py-0.5 text-xs font-semibold text-biosafe-red border border-red-200">
            🛡️ Staff
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="hidden text-right md:block">
            <p className="text-xs font-semibold text-biosafe-text leading-tight">{user.name}</p>
            <p className="text-[10px] text-biosafe-muted">{user.department}</p>
          </div>
          <Link to="/settings">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-biosafe-green-light text-biosafe-green-dark font-bold text-sm border border-biosafe-green/20 hover:bg-biosafe-green-light/80 transition-colors">
              {initials}
            </div>
          </Link>
        </div>

        <button
          onClick={logout}
          title="Sign Out"
          className="flex h-9 w-9 items-center justify-center rounded-biosafe-sm border border-biosafe-border hover:bg-red-50 text-biosafe-muted hover:text-biosafe-red transition-all cursor-pointer"
        >
          🚪
        </button>
      </div>
    </header>
  );
};

export default Navbar;
