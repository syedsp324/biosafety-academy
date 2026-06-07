import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';

const SettingsPage = () => {
  const { user, refreshUser } = useAuth();
  
  // Profile state
  const [name, setName] = useState(user?.name || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [semester, setSemester] = useState(user?.semester || '');
  const [profileSaving, setProfileSaving] = useState(false);

  // Key state
  const [apiKey, setApiKey] = useState(localStorage.getItem('biosafe_groq_key') || '');
  const [keySaving, setKeySaving] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Name cannot be empty.');
      return;
    }

    setProfileSaving(true);
    try {
      await api.put('/api/users/profile', {
        name: name.trim(),
        department: department.trim(),
        semester: semester.trim()
      });
      await refreshUser(); // Sync context
      alert('Profile updated successfully!');
    } catch (error) {
      alert('Failed to update profile: ' + error.message);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSaveKey = (e) => {
    e.preventDefault();
    setKeySaving(true);
    try {
      if (apiKey.trim()) {
        localStorage.setItem('biosafe_groq_key', apiKey.trim());
        alert('Groq API key override saved!');
      } else {
        localStorage.removeItem('biosafe_groq_key');
        alert('API key override cleared.');
      }
    } catch (error) {
      alert('Failed to save key: ' + error.message);
    } finally {
      setKeySaving(false);
    }
  };

  const depts = [
    'Medical Microbiology',
    'Biotechnology',
    'Virology & Biosafety',
    'Immunology',
    'Pathology & Lab Medicine',
    'Biosafety Office'
  ];

  const sems = [
    'Semester 1', 'Semester 2', 'Semester 3', 'Semester 4',
    'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8',
    'Faculty'
  ];

  return (
    <div className="space-y-6 animate-fadeIn font-space">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-biosafe-text leading-tight">Settings</h1>
        <p className="text-xs md:text-sm text-biosafe-muted mt-0.5">
          Manage your personal workspace preferences and API credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Profile Card */}
        <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider border-b pb-2">Student Profile</h3>
          
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-1.5 border border-biosafe-border rounded-biosafe-sm bg-white text-xs focus:outline-none focus:border-biosafe-green"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-1.5">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-1.5 border border-biosafe-border rounded-biosafe-sm bg-white text-xs focus:outline-none focus:border-biosafe-green"
              >
                {depts.map((d, i) => (
                  <option key={i} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-1.5">
                Semester / Role
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3 py-1.5 border border-biosafe-border rounded-biosafe-sm bg-white text-xs focus:outline-none focus:border-biosafe-green"
              >
                {sems.map((s, i) => (
                  <option key={i} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-[10px] text-biosafe-muted uppercase tracking-wider font-bold mb-1">Registration Identifier (Read-only)</span>
              <code className="block bg-neutral-50 px-3 py-1.5 border rounded text-xs font-mono text-biosafe-muted select-all">
                {user?.rollNumber}
              </code>
            </div>

            <button
              type="submit"
              disabled={profileSaving}
              className="px-4 py-2 bg-biosafe-green-dark text-white font-bold text-xs md:text-sm rounded-biosafe-sm hover:opacity-90 transition-all cursor-pointer shadow-sm disabled:opacity-40"
            >
              {profileSaving ? 'Saving changes...' : '💾 Save Profile'}
            </button>
          </form>
        </div>

        {/* Credentials Card */}
        <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm space-y-4 h-fit">
          <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider border-b pb-2">AI Engine Keys</h3>
          
          <form onSubmit={handleSaveKey} className="space-y-4">
            <p className="text-xs text-biosafe-muted leading-relaxed">
              If the backend administrator has not set up the system-wide Groq API Key, you can add your personal developer key below to enable live Llama3 evaluations on the simulator.
            </p>
            
            <div>
              <label className="block text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-1.5">
                Groq API Key Override
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="gsk-..."
                className="w-full px-3 py-1.5 border border-biosafe-border rounded-biosafe-sm bg-white font-mono text-xs focus:outline-none focus:border-biosafe-green"
              />
              <span className="text-[10px] text-biosafe-muted leading-relaxed mt-1.5 block">
                This key is stored only inside your browser's local sandbox storage and never leaves your device. Leave empty to clean out.
              </span>
            </div>

            <button
              type="submit"
              disabled={keySaving}
              className="px-4 py-2 bg-biosafe-green-dark text-white font-bold text-xs md:text-sm rounded-biosafe-sm hover:opacity-90 transition-all cursor-pointer shadow-sm"
            >
              🔑 Update Credentials
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default SettingsPage;
