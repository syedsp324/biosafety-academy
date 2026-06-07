import React, { useEffect, useState } from 'react';
import { Command } from 'cmdk';
import { useNavigate } from 'react-router-dom';
import { Search, FileText, Compass, HelpCircle } from 'lucide-react';
import './CommandPalette.css'; // Custom styles for cmdk overlay

export const CommandPalette = ({ open, setOpen }) => {
  const navigate = useNavigate();

  // Toggle the menu when pressing cmd+k
  useEffect(() => {
    const down = (e) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [setOpen]);

  const handleSelect = (path) => {
    setOpen(false);
    navigate(path);
  };

  if (!open) return null;

  return (
    <div className="cmdk-overlay" onClick={() => setOpen(false)}>
      <div className="cmdk-dialog-wrapper" onClick={(e) => e.stopPropagation()}>
        <Command label="Global Command Palette">
          <div className="flex items-center gap-2 border-b border-[var(--color-border-strong)] px-3 py-2">
            <Search className="text-[var(--color-text-secondary)]" size={16} />
            <Command.Input placeholder="Search pathogens, protocols, or pages... (Ctrl+K)" className="cmdk-input" />
          </div>
          <Command.List className="cmdk-list max-h-[300px] overflow-y-auto p-2">
            <Command.Empty className="p-4 text-center text-xs font-mono text-[var(--color-text-muted)]">No results found.</Command.Empty>
            
            <Command.Group heading="Navigation" className="cmdk-group text-xs font-mono font-bold text-[var(--color-text-secondary)] px-2 py-1 select-none">
              <Command.Item onSelect={() => handleSelect('/dashboard')} className="cmdk-item flex items-center gap-2 text-sm p-2 rounded-[var(--radius-sm)] cursor-pointer">
                <Compass size={14} />
                <span>Go to Dashboard</span>
              </Command.Item>
              <Command.Item onSelect={() => handleSelect('/training')} className="cmdk-item flex items-center gap-2 text-sm p-2 rounded-[var(--radius-sm)] cursor-pointer">
                <Compass size={14} />
                <span>Go to Training Modules</span>
              </Command.Item>
              <Command.Item onSelect={() => handleSelect('/simulator')} className="cmdk-item flex items-center gap-2 text-sm p-2 rounded-[var(--radius-sm)] cursor-pointer">
                <Compass size={14} />
                <span>Go to AI Simulator</span>
              </Command.Item>
              <Command.Item onSelect={() => handleSelect('/classifier')} className="cmdk-item flex items-center gap-2 text-sm p-2 rounded-[var(--radius-sm)] cursor-pointer">
                <Compass size={14} />
                <span>Go to Risk Classifier</span>
              </Command.Item>
              <Command.Item onSelect={() => handleSelect('/protocols')} className="cmdk-item flex items-center gap-2 text-sm p-2 rounded-[var(--radius-sm)] cursor-pointer">
                <Compass size={14} />
                <span>Go to Protocol Library</span>
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Resources" className="cmdk-group text-xs font-mono font-bold text-[var(--color-text-secondary)] px-2 py-1 mt-2 select-none">
              <Command.Item onSelect={() => handleSelect('/protocols')} className="cmdk-item flex items-center gap-2 text-sm p-2 rounded-[var(--radius-sm)] cursor-pointer">
                <FileText size={14} />
                <span>Biological Spill SOP (BSL-2)</span>
              </Command.Item>
              <Command.Item onSelect={() => handleSelect('/protocols')} className="cmdk-item flex items-center gap-2 text-sm p-2 rounded-[var(--radius-sm)] cursor-pointer">
                <FileText size={14} />
                <span>Needlestick SOP (BSL-2)</span>
              </Command.Item>
              <Command.Item onSelect={() => handleSelect('/protocols')} className="cmdk-item flex items-center gap-2 text-sm p-2 rounded-[var(--radius-sm)] cursor-pointer">
                <FileText size={14} />
                <span>Centrifuge Safety SOP</span>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
};

export default CommandPalette;
