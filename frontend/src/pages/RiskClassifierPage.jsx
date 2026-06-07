import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';

const RiskClassifierPage = () => {
  const [pathogenName, setPathogenName] = useState('');
  const [transmissionMode, setTransmissionMode] = useState('Aerosol');
  const [mortalityRate, setMortalityRate] = useState('Medium');
  const [treatmentAvailability, setTreatmentAvailability] = useState('Yes');
  const [vaccineAvailability, setVaccineAvailability] = useState('Yes');
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      const data = await api.get('/api/classifier/history');
      setHistory(data);
    } catch (error) {
      console.error('Error fetching classifier history:', error);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleClassify = async (e) => {
    e.preventDefault();
    if (!pathogenName.trim()) {
      alert('Please enter a pathogen name.');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const res = await api.post('/api/classifier/classify', {
        pathogenName: pathogenName.trim(),
        transmissionMode,
        mortalityRate,
        treatmentAvailability,
        vaccineAvailability
      });
      
      setResult(res);
      setPathogenName(''); // Clear name
      await fetchHistory(); // Sync history
    } catch (error) {
      alert('Classification error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getBslBadgeColor = (bsl) => {
    switch (bsl) {
      case 'BSL-4': return 'bg-biosafe-red text-white border-transparent';
      case 'BSL-3': return 'bg-biosafe-coral text-white border-transparent';
      case 'BSL-2': return 'bg-biosafe-amber text-white border-transparent';
      case 'BSL-1':
      default: return 'bg-biosafe-green text-white border-transparent';
    }
  };

  const getRiskScoreColor = (score) => {
    if (score >= 75) return 'text-biosafe-red border-biosafe-red';
    if (score >= 45) return 'text-biosafe-amber border-biosafe-amber';
    return 'text-biosafe-green border-biosafe-green';
  };

  return (
    <div className="space-y-6 animate-fadeIn font-space">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-biosafe-text leading-tight">BSL Risk Classifier</h1>
        <p className="text-xs md:text-sm text-biosafe-muted mt-0.5">
          Determine biosafety levels, calculate risk scores, and view containment requirements for raw pathogens.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Input Form Panel */}
        <div className="md:col-span-1 bg-white border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm h-fit">
          <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-4">Pathogen Parameters</h3>
          
          <form onSubmit={handleClassify} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-1.5">
                Pathogen Name
              </label>
              <input
                type="text"
                required
                value={pathogenName}
                onChange={(e) => setPathogenName(e.target.value)}
                placeholder="e.g. Bacillus anthracis"
                className="w-full px-3 py-1.5 border border-biosafe-border rounded-biosafe-sm bg-white text-xs focus:outline-none focus:border-biosafe-green focus:ring-2 focus:ring-biosafe-green/10"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-1.5">
                Primary Transmission Mode
              </label>
              <select
                value={transmissionMode}
                onChange={(e) => setTransmissionMode(e.target.value)}
                className="w-full px-3 py-1.5 border border-biosafe-border rounded-biosafe-sm bg-white text-xs focus:outline-none focus:border-biosafe-green"
              >
                <option value="Aerosol">Aerosol / Inhalation</option>
                <option value="Contact">Direct Contact / Splash</option>
                <option value="Ingestion">Ingestion / Fecal-Oral</option>
                <option value="Vector">Vector-borne</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-1.5">
                Mortality Rate
              </label>
              <select
                value={mortalityRate}
                onChange={(e) => setMortalityRate(e.target.value)}
                className="w-full px-3 py-1.5 border border-biosafe-border rounded-biosafe-sm bg-white text-xs focus:outline-none focus:border-biosafe-green"
              >
                <option value="High">High (&gt;50%)</option>
                <option value="Medium">Medium (5-50%)</option>
                <option value="Low">Low (&lt;5%)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-biosafe-muted uppercase tracking-wider mb-1.5">
                  Treatments?
                </label>
                <select
                  value={treatmentAvailability}
                  onChange={(e) => setTreatmentAvailability(e.target.value)}
                  className="w-full px-2 py-1.5 border border-biosafe-border rounded-biosafe-sm bg-white text-xs focus:outline-none focus:border-biosafe-green"
                >
                  <option value="Yes">Available (Yes)</option>
                  <option value="No">None (No)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-biosafe-muted uppercase tracking-wider mb-1.5">
                  Vaccines?
                </label>
                <select
                  value={vaccineAvailability}
                  onChange={(e) => setVaccineAvailability(e.target.value)}
                  className="w-full px-2 py-1.5 border border-biosafe-border rounded-biosafe-sm bg-white text-xs focus:outline-none focus:border-biosafe-green"
                >
                  <option value="Yes">Available (Yes)</option>
                  <option value="No">None (No)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-biosafe-green-dark text-white font-bold rounded-biosafe-sm hover:opacity-90 transition-all text-xs cursor-pointer shadow-sm disabled:opacity-40"
            >
              {loading ? 'Analyzing Bio-threat...' : '🧬 Run BSL Classifier'}
            </button>
          </form>
        </div>

        {/* Results Output Panel */}
        <div className="md:col-span-2 bg-white border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm flex flex-col justify-center min-h-[300px]">
          {result ? (
            <div className="space-y-4 animate-scaleIn">
              <span className="text-[10px] font-bold text-biosafe-muted uppercase tracking-widest block border-b pb-2">
                Classification Report: <span className="text-biosafe-text font-bold font-mono">{result.pathogenName}</span>
              </span>

              <div className="flex flex-col sm:flex-row gap-5 items-center justify-start py-2">
                {/* BSL Badge */}
                <div className={`px-5 py-3 rounded-xl font-bold font-space text-lg shadow-sm border ${getBslBadgeColor(result.recommendedBsl)}`}>
                  {result.recommendedBsl}
                </div>
                
                {/* Risk Ring */}
                <div className="flex items-center gap-3">
                  <div className={`w-14 h-14 rounded-full border-[3px] flex items-center justify-center font-mono font-bold text-xs shrink-0 bg-neutral-50 ${getRiskScoreColor(result.riskScore)}`}>
                    {result.riskScore}%
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-biosafe-text leading-tight">Bio-Threat Risk Factor</h4>
                    <p className="text-[10px] text-biosafe-muted mt-0.5">Calculated using pathogenicity, treatment parameters, and transmission modes.</p>
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <div className="space-y-3">
                <div className="p-3 rounded-lg border border-neutral-100 bg-neutral-50/50">
                  <h5 className="text-[10px] font-bold text-biosafe-muted uppercase tracking-wider mb-1">🛡️ Recommended PPE</h5>
                  <p className="text-xs text-biosafe-text leading-relaxed">{result.ppeRecommendation}</p>
                </div>
                
                <div className="p-3 rounded-lg border border-neutral-100 bg-neutral-50/50">
                  <h5 className="text-[10px] font-bold text-biosafe-muted uppercase tracking-wider mb-1">🔒 Containment Guidelines</h5>
                  <p className="text-xs text-biosafe-text leading-relaxed">{result.containmentRecommendation}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center p-6 text-biosafe-muted flex flex-col items-center justify-center h-full">
              <span className="text-4xl mb-2">🧬</span>
              <h4 className="text-xs md:text-sm font-bold text-biosafe-text">No pathogen analyzed yet</h4>
              <p className="text-[10px] max-w-xs leading-relaxed mt-1">
                Enter pathogen characteristics in the form on the left and run the classifier to display recommended containment parameters.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* History Log Section */}
      <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm">
        <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-4">Research Classification History</h3>
        
        {historyLoading ? (
          <p className="text-xs text-biosafe-muted text-center py-4">Syncing database history...</p>
        ) : history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-biosafe-border text-biosafe-muted text-[10px] uppercase font-bold tracking-wider">
                  <th className="pb-2">Pathogen</th>
                  <th className="pb-2">Transmission</th>
                  <th className="pb-2">Mortality</th>
                  <th className="pb-2">Cures?</th>
                  <th className="pb-2">BSL Rating</th>
                  <th className="pb-2">Threat score</th>
                  <th className="pb-2 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {history.map((h, i) => (
                  <tr key={i} className="hover:bg-neutral-50/50">
                    <td className="py-2.5 font-bold font-mono text-biosafe-text">{h.pathogenName}</td>
                    <td className="py-2.5 text-biosafe-muted">{h.transmissionMode}</td>
                    <td className="py-2.5 text-biosafe-muted">{h.mortalityRate}</td>
                    <td className="py-2.5 text-biosafe-muted">
                      Tx: {h.treatmentAvailability} · Vx: {h.vaccineAvailability}
                    </td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        h.recommendedBsl === 'BSL-4' ? 'bg-red-500 text-white' : 
                        h.recommendedBsl === 'BSL-3' ? 'bg-orange-500 text-white' :
                        h.recommendedBsl === 'BSL-2' ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'
                      }`}>
                        {h.recommendedBsl}
                      </span>
                    </td>
                    <td className="py-2.5 font-mono font-semibold">{h.riskScore}%</td>
                    <td className="py-2.5 text-right text-biosafe-muted text-[10px]">
                      {new Date(h.timestamp).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-biosafe-muted text-center py-4">No classifications stored in database yet.</p>
        )}
      </div>

    </div>
  );
};

export default RiskClassifierPage;
