import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../design-system/components/ThemeProvider';
import * as Avatar from '@radix-ui/react-avatar';
import {
  LayoutDashboard,
  BookOpen,
  FileQuestion,
  Brain,
  Dna,
  Library,
  Users,
  BarChart3,
  Award,
  Settings,
  Shield,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { clsx } from 'clsx';

const Sidebar = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);

  if (!user) return null;

  const initials = user.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'YN';

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/training', label: 'Modules', icon: BookOpen },
    { to: '/quiz', label: 'Quiz', icon: FileQuestion, badge: 'Adaptive' },
    { to: '/simulator', label: 'AI Simulator', icon: Brain, badge: 'New', badgeColor: 'bg-[var(--color-red)] text-white' },
    { to: '/classifier', label: 'Risk Classifier', icon: Dna },
    { to: '/protocols', label: 'Protocol Library', icon: Library },
    { to: '/peer-review', label: 'Peer Review', icon: Users },
    { to: '/results', label: 'Results', icon: BarChart3 },
    { to: '/certificate', label: 'Certificate', icon: Award },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  if (user.isAdmin) {
    navItems.push({ to: '/admin', label: 'Admin Panel', icon: Shield });
  }

  return (
    <aside
      className={clsx(
        "bg-[var(--color-bg-surface)] border-r border-[var(--color-border)] flex flex-col sticky top-0 h-screen shrink-0 transition-all duration-300 z-20",
        collapsed ? "w-16" : "w-[240px]"
      )}
    >
      {/* Brand Header */}
      <div className={clsx("p-5 border-b border-[var(--color-border)] flex items-center justify-between", collapsed && "px-3")}>
        {!collapsed && (
          <div className="flex flex-col gap-1">
            <span className="inline-flex w-fit items-center gap-1 bg-[var(--color-teal-dim)] border border-[rgba(0,212,170,0.2)] text-[var(--color-teal)] text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              🧪 BSL Certified
            </span>
            <h1 className="text-base font-display font-bold text-[var(--color-text-primary)]">BioSafe Academy</h1>
            <p className="text-[11px] text-[var(--color-text-secondary)] font-medium">Full-Stack v2.0</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-overlay)] transition-colors ml-auto"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Navigation menu */}
      <nav className="flex-1 flex flex-col gap-1 p-3 overflow-y-auto">
        {navItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={idx}
              to={item.to}
              className={({ isActive }) =>
                clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-sm font-mono transition-all duration-200 cursor-pointer relative group",
                  isActive
                    ? "bg-[var(--color-teal-dim)] text-[var(--color-teal)] font-bold border-l-2 border-[var(--color-teal)]"
                    : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]"
                )
              }
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span className="font-medium truncate">{item.label}</span>}
              {!collapsed && item.badge && (
                <span className={clsx(
                  "ml-auto text-[9px] px-1.5 py-0.5 rounded-[var(--radius-sm)] font-mono font-bold tracking-wider uppercase",
                  item.badgeColor || "bg-[var(--color-teal)] text-[var(--color-text-inverse)]"
                )}>
                  {item.badge}
                </span>
              )}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-[var(--color-bg-overlay)] border border-[var(--color-border-strong)] text-[var(--color-text-primary)] text-xs rounded-[var(--radius-sm)] opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-55">
                  {item.label}
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className={clsx("p-4 border-t border-[var(--color-border)] flex flex-col gap-3 bg-[var(--color-bg-elevated)]", collapsed && "items-center px-2")}>
        <div className="flex items-center gap-3 w-full">
          <Avatar.Root className="w-8.5 h-8.5 rounded-full bg-[var(--color-bg-overlay)] border border-[var(--color-border-strong)] flex items-center justify-center font-mono font-bold text-xs text-[var(--color-text-primary)] shrink-0 overflow-hidden select-none">
            <Avatar.Fallback>{initials}</Avatar.Fallback>
          </Avatar.Root>
          
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-[var(--color-text-primary)] truncate">{user.name}</h4>
              <p className="text-[10px] text-[var(--color-teal)] font-mono font-bold">✨ {user.xp || 0} XP</p>
            </div>
          )}
        </div>

        {/* Action controls footer: Theme and Log Out */}
        {!collapsed && (
          <div className="flex items-center justify-between w-full pt-2 border-t border-[var(--color-border)]/50">
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-overlay)] transition-colors flex items-center gap-1.5 text-xs font-mono font-bold"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={12} /> : <Moon size={12} />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
