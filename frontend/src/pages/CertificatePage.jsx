import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useNavigate } from 'react-router-dom';

const CertificatePage = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCertStatus = async () => {
      try {
        const res = await api.get('/api/certificates');
        setData(res);
      } catch (error) {
        console.error('Error loading certificate status:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCertStatus();
  }, []);

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <div className="flex gap-1.5 items-center justify-center text-biosafe-muted text-xs font-semibold">
          <div className="w-2 h-2 bg-biosafe-green rounded-full animate-ping"></div>
          Checking certificate credentials...
        </div>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const modules = [
    { label: 'PPE Usage', id: 'module-0' },
    { label: 'Waste Disposal', id: 'module-1' },
    { label: 'Containment', id: 'module-2' },
    { label: 'Emergency Procedures', id: 'module-3' }
  ];

  return (
    <div className="space-y-6 animate-fadeIn font-space">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-biosafe-text leading-tight">Pathway Certificate</h1>
        <p className="text-xs md:text-sm text-biosafe-muted mt-0.5">
          Unlock your official BioSafe Academy completion certificate.
        </p>
      </div>

      {data?.locked ? (
        /* LOCKED CERTIFICATE PANEL */
        <div className="max-w-xl mx-auto bg-white border border-biosafe-border rounded-biosafe-lg p-6 sm:p-8 shadow-sm">
          <div className="text-center mb-6">
            <span className="text-5xl block mb-2">🔒</span>
            <h3 className="text-base sm:text-lg font-bold text-biosafe-text">Certificate Locked</h3>
            <p className="text-xs text-biosafe-muted max-w-sm mx-auto mt-1 leading-relaxed">
              Complete all 4 modules and achieve a minimum average quiz score of 70% to unlock your certificate.
            </p>
          </div>

          <div className="space-y-5 border-t border-biosafe-border pt-5">
            {/* Criteria 1: Modules */}
            <div>
              <div className="flex justify-between items-center text-xs font-bold text-biosafe-text mb-2">
                <span>1. Completed Training Modules</span>
                <span className={data.criteria.hasCompletedAllModules ? 'text-biosafe-green-dark' : 'text-biosafe-amber'}>
                  {data.stats.modulesCompletedCount} / 4 completed
                </span>
              </div>
              
              {/* Module badges checklist */}
              <div className="grid grid-cols-2 gap-2.5">
                {modules.map((m, i) => {
                  const done = data.stats.modulesCompletedCount > i; // approximate completed
                  return (
                    <div 
                      key={m.id} 
                      className={`flex items-center gap-2 p-2 rounded border text-xs ${
                        done ? 'bg-biosafe-green-light/30 border-green-200 text-biosafe-green-dark' : 'bg-neutral-50/50 border-neutral-100 text-biosafe-muted'
                      }`}
                    >
                      <span>{done ? '✓' : '○'}</span>
                      <span className="truncate">{m.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Criteria 2: Average Score */}
            <div>
              <div className="flex justify-between items-center text-xs font-bold text-biosafe-text mb-1.5">
                <span>2. Average Quiz Score</span>
                <span className={data.criteria.hasPassingAverage ? 'text-biosafe-green-dark' : 'text-biosafe-red'}>
                  {data.stats.averageScore}% average (Required: 70%)
                </span>
              </div>
              <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${data.criteria.hasPassingAverage ? 'bg-biosafe-green' : 'bg-biosafe-red'}`} 
                  style={{ width: `${Math.min(100, data.stats.averageScore)}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Call to action triggers */}
          <div className="flex justify-center gap-3 mt-8 border-t border-biosafe-border pt-5">
            <button
              onClick={() => navigate('/training')}
              className="px-4 py-2 bg-biosafe-green-dark text-white font-bold text-xs md:text-sm rounded-biosafe-sm hover:opacity-90 transition-all cursor-pointer shadow-sm"
            >
              📚 Back to Training
            </button>
            <button
              onClick={() => navigate('/quiz')}
              className="px-4 py-2 bg-white border border-biosafe-border text-biosafe-muted hover:bg-neutral-50 hover:text-biosafe-text font-bold text-xs md:text-sm rounded-biosafe-sm transition-all cursor-pointer"
            >
              📝 Take a Quiz
            </button>
          </div>
        </div>
      ) : (
        /* UNLOCKED / ACTIVE CERTIFICATE */
        <div className="space-y-6">
          
          {/* Certificate Container */}
          <div className="printable-cert relative overflow-hidden bg-biosafe-green-darkest border-[12px] border-biosafe-green-dark rounded-biosafe-lg p-8 md:p-12 text-center text-white shadow-md max-w-2xl mx-auto">
            {/* Double border details */}
            <div className="absolute inset-2 border border-white/20 rounded-md pointer-events-none"></div>
            <div className="absolute right-[-40px] top-[-40px] w-[160px] h-[160px] rounded-full bg-biosafe-green/15 pointer-events-none"></div>

            <div className="relative z-10 space-y-6">
              <span className="text-4xl block">🏅</span>
              
              <div>
                <h2 className="text-xs font-bold text-[#9FE1CB] tracking-[0.25em] uppercase font-space">
                  Certificate of Completion
                </h2>
                <h3 className="text-xl md:text-2xl font-bold font-space mt-1">
                  BioSafe Academy
                </h3>
              </div>

              <div className="py-2">
                <p className="text-[11px] text-[#9FE1CB] italic">This certifies that</p>
                <div className="text-2xl md:text-3xl font-bold font-space border-b-2 border-biosafe-green/40 pb-1.5 px-4 inline-block italic mt-2 text-white">
                  {data.certificate.userName}
                </div>
                <p className="text-[11px] text-[#9FE1CB] mt-2 font-mono">
                  Roll No: {data.certificate.rollNumber} · {data.certificate.department}
                </p>
              </div>

              <p className="text-xs md:text-sm text-[#9FE1CB] max-w-md mx-auto leading-relaxed">
                has successfully completed the Biosafety Training Programme, proving compliance knowledge across PPE, Waste Disposal, Laboratory Containment, and Incident Reporting.
              </p>

              {/* Modules Ticks Row */}
              <div className="flex flex-wrap gap-2 justify-center py-2">
                {modules.map((m, i) => (
                  <span key={i} className="text-[9px] bg-biosafe-green/30 border border-biosafe-green/50 px-2 py-0.5 rounded-full text-[#9FE1CB] font-bold">
                    ✓ {m.label}
                  </span>
                ))}
              </div>

              {/* Footer Stats block */}
              <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5 text-center">
                <div>
                  <div className="text-base md:text-lg font-bold font-space">{data.certificate.totalXp}</div>
                  <div className="text-[9px] text-[#9FE1CB]">Total XP</div>
                </div>
                <div>
                  <div className="text-base md:text-lg font-bold font-space">
                    {new Date(data.certificate.issuedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}
                  </div>
                  <div className="text-[9px] text-[#9FE1CB]">Issued Date</div>
                </div>
                <div>
                  <div className="text-base md:text-lg font-bold font-mono text-[#9FE1CB] tracking-wider truncate">
                    {data.certificate.certCode}
                  </div>
                  <div className="text-[9px] text-[#9FE1CB]">Verification Code</div>
                </div>
              </div>

            </div>
          </div>

          {/* Action trigger row */}
          <div className="flex justify-center gap-3">
            <button
              onClick={handlePrint}
              className="px-5 py-2.5 bg-biosafe-green-dark text-white font-bold text-xs md:text-sm rounded-biosafe-sm hover:opacity-90 transition-all cursor-pointer shadow-sm flex items-center gap-1.5"
            >
              🖨️ Print Certificate
            </button>
            
            <button
              onClick={() => navigate('/simulator')}
              className="px-5 py-2.5 bg-white border border-biosafe-border text-biosafe-muted hover:bg-neutral-50 hover:text-biosafe-text font-bold text-xs md:text-sm rounded-biosafe-sm transition-all cursor-pointer"
            >
              🧠 Continue Training
            </button>
          </div>

        </div>
      )}

    </div>
  );
};

export default CertificatePage;
