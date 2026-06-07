import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('Medical Microbiology');
  const [semester, setSemester] = useState('Semester 1');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !rollNumber) {
      setError('Please provide both your Name and Roll Number.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login(name, rollNumber, department, semester);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await login('Jane Doe', 'BIO-2026-004', 'Virology & Biosafety', 'Semester 4');
      navigate('/dashboard');
    } catch (err) {
      setError('Demo login failed: ' + err.message);
    } finally {
      setLoading(false);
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
    <div className="flex min-h-screen items-center justify-center bg-biosafe-bg px-4 relative overflow-hidden font-space">
      {/* Decorative background glow circles */}
      <div className="absolute top-[-100px] left-[-100px] w-[350px] h-[350px] rounded-full bg-biosafe-green/10 filter blur-[80px] pointer-events-none"></div>
      <div className="absolute bottom-[-100px] right-[-100px] w-[350px] h-[350px] rounded-full bg-biosafe-green/10 filter blur-[80px] pointer-events-none"></div>

      <div className="w-full max-w-md bg-white border border-biosafe-border rounded-biosafe-lg p-6 sm:p-8 shadow-sm relative z-10">
        
        {/* Brand details */}
        <div className="text-center mb-6">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-biosafe-green-light text-biosafe-green-dark text-2xl mb-3 shadow-sm border border-biosafe-green/10">
            🧪
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-biosafe-text leading-tight">
            BioSafe Academy
          </h2>
          <p className="text-xs text-biosafe-muted mt-1 leading-relaxed">
            Biosafety Level Compliance & Emergency Simulator
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-biosafe-red-light border border-red-200 text-biosafe-red rounded-lg text-xs font-semibold leading-relaxed">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jane Doe"
              className="w-full px-3 py-2 border border-biosafe-border rounded-biosafe-sm bg-white focus:outline-none focus:border-biosafe-green focus:ring-2 focus:ring-biosafe-green/10 text-xs md:text-sm text-biosafe-text placeholder:text-neutral-300"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-1.5">
              Roll / Registration Number
            </label>
            <input
              type="text"
              required
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              placeholder="e.g. BIO-2026-004"
              className="w-full px-3 py-2 border border-biosafe-border rounded-biosafe-sm bg-white focus:outline-none focus:border-biosafe-green focus:ring-2 focus:ring-biosafe-green/10 text-xs md:text-sm text-biosafe-text placeholder:text-neutral-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-1.5">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 border border-biosafe-border rounded-biosafe-sm bg-white focus:outline-none focus:border-biosafe-green focus:ring-2 focus:ring-biosafe-green/10 text-xs text-biosafe-text"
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
                className="w-full px-3 py-2 border border-biosafe-border rounded-biosafe-sm bg-white focus:outline-none focus:border-biosafe-green focus:ring-2 focus:ring-biosafe-green/10 text-xs text-biosafe-text"
              >
                {sems.map((s, i) => (
                  <option key={i} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-biosafe-green-dark text-white font-bold rounded-biosafe-sm hover:opacity-90 transition-all text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In to Workspace 🧪'}
          </button>
        </form>

        <div className="relative flex py-4 items-center">
          <div className="flex-grow border-t border-biosafe-border"></div>
          <span className="flex-shrink mx-4 text-[10px] text-biosafe-muted uppercase tracking-widest font-bold">Or Sandbox Review</span>
          <div className="flex-grow border-t border-biosafe-border"></div>
        </div>

        <button
          onClick={handleDemoLogin}
          disabled={loading}
          className="w-full py-2.5 bg-biosafe-amber-light border border-biosafe-amber/30 text-biosafe-amber font-bold rounded-biosafe-sm hover:bg-biosafe-amber-light/85 transition-all text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          🔑 Direct Demo Mode Login
        </button>

        <div className="mt-5 text-[10px] text-center text-biosafe-muted leading-relaxed">
          Demo Mode writes locally. Production Firebase Auth triggers if VITE_USE_FIREBASE=true and credentials are provided.
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
