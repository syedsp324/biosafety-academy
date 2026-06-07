import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();

  if (!user) return null;

  const initials = user.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'YN';

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { to: '/training', label: 'Modules', icon: '📚' },
    { to: '/quiz', label: 'Quiz', icon: '📝', badge: '3' },
    { to: '/simulator', label: 'AI Simulator', icon: '🧠', badge: 'New', badgeColor: 'bg-biosafe-red text-white' },
    { to: '/classifier', label: 'Risk Classifier', icon: '🧬' },
    { to: '/results', label: 'Results', icon: '📊' },
    { to: '/certificate', label: 'Certificate', icon: '🏅' },
    { to: '/settings', label: 'Settings', icon: '⚙️' },
  ];

  // Add Admin item if user is an admin
  if (user.isAdmin) {
    navItems.push({ to: '/admin', label: 'Admin Panel', icon: '🛡️' });
  }

  return (
    <aside className="w-full md:w-[240px] bg-white border-b md:border-b-0 md:border-r border-biosafe-border flex flex-row md:flex-col md:sticky md:top-0 md:h-screen md:overflow-y-auto shrink-0 z-20">
      {/* Brand Logo Header - Hidden on mobile */}
      <div className="hidden md:block p-5 border-b border-biosafe-border">
        <div className="inline-flex items-center gap-1.5 bg-biosafe-green-light text-biosafe-green-dark text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-2">
          🧪 BSL Certified
        </div>
        <h1 className="text-base font-bold text-biosafe-text">BioSafe Academy</h1>
        <p className="text-[11px] text-biosafe-muted mt-0.5">Biosafety Training Platform</p>
      </div>

      {/* Navigation menu */}
      <nav className="flex flex-row md:flex-col items-center md:items-stretch gap-1 p-2 md:p-3 overflow-x-auto md:overflow-x-visible w-full md:flex-1">
        <div className="hidden md:block text-[9px] font-bold text-biosafe-muted uppercase tracking-widest px-2 py-1 mb-1">
          Main Menu
        </div>
        
        {navItems.map((item, idx) => (
          <NavLink
            key={idx}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs md:text-sm font-medium transition-all w-max md:w-full shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-biosafe-green-light text-biosafe-green-dark font-semibold'
                  : 'text-biosafe-muted hover:bg-biosafe-green-light/40 hover:text-biosafe-green-dark'
              }`
            }
          >
            <span className="text-base">{item.icon}</span>
            <span>{item.label}</span>
            {item.badge && (
              <span className={`ml-auto text-[9px] px-1.5 py-0.5 rounded-md font-bold ${item.badgeColor || 'bg-biosafe-green-dark text-white'}`}>
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Status Footer - Hidden on mobile */}
      <div className="hidden md:flex p-4 border-t border-biosafe-border items-center gap-3 bg-neutral-50/50">
        <div className="w-8.5 h-8.5 rounded-full bg-biosafe-green-light border border-biosafe-green/10 flex items-center justify-center font-bold text-biosafe-green-dark text-xs shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-semibold text-biosafe-text truncate leading-tight">{user.name}</h4>
          <p className="text-[10px] text-biosafe-green-dark font-bold mt-0.5">✨ {user.xp || 0} XP earned</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
