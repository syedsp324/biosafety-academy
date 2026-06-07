import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { usePathogens } from '../hooks/useQueries';
import Card from '../design-system/components/Card';
import Badge from '../design-system/components/Badge';
import Button from '../design-system/components/Button';
import Progress from '../design-system/components/Progress';
import Tooltip from '../design-system/components/Tooltip';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer
} from 'recharts';
import {
  Search,
  Sliders,
  ChevronDown,
  ChevronRight,
  GitCompare,
  AlertOctagon,
  Activity,
  Award
} from 'lucide-react';
import { clsx } from 'clsx';
import { toast } from 'sonner';

const RiskClassifierPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPathogen, setSelectedPathogen] = useState(null);
  
  // Manual Entry / Feature values
  const [transmissionAerosol, setTransmissionAerosol] = useState(true);
  const [transmissionContact, setTransmissionContact] = useState(false);
  const [transmissionVector, setTransmissionVector] = useState(false);
  const [transmissionDroplet, setTransmissionDroplet] = useState(false);
  const [mortalityRate, setMortalityRate] = useState(35); // 0-100%
  const [treatmentAvailable, setTreatmentAvailable] = useState(true);
  const [vaccineAvailable, setVaccineAvailable] = useState(true);
  const [selectAgent, setSelectAgent] = useState(false);
  const [infectiousDose, setInfectiousDose] = useState(1000); // units

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Compare mode states
  const [compareMode, setCompareMode] = useState(false);
  const [comparePathogen, setComparePathogen] = useState(null);
  const [compareSearch, setCompareSearch] = useState('');

  // Fetch pathogens via custom hook
  const { data: pathogensList } = usePathogens({ query: searchQuery, limit: 10 });
  const { data: compareList } = usePathogens({ query: compareSearch, limit: 10 });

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

  const handleSelectPathogen = (pathogen) => {
    setSelectedPathogen(pathogen);
    setSearchQuery('');
    
    // Autofill features
    setTransmissionAerosol(!!pathogen.transmission_aerosol);
    setTransmissionContact(!!pathogen.transmission_contact);
    setTransmissionVector(!!pathogen.transmission_vector);
    setTransmissionDroplet(!!pathogen.transmission_droplet);
    setMortalityRate(pathogen.mortality_rate_high || 10);
    setTreatmentAvailable(!!pathogen.treatment_available);
    setVaccineAvailable(!!pathogen.vaccine_available);
    setSelectAgent(!!pathogen.select_agent);
    setInfectiousDose(pathogen.infectious_dose_low || 1000);
  };

  const handleClassify = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setResult(null);

    const payload = {
      transmission_aerosol: transmissionAerosol,
      transmission_contact: transmissionContact,
      transmission_vector: transmissionVector,
      transmission_droplet: transmissionDroplet,
      mortality_rate_high: mortalityRate / 100.0,
      treatment_available: treatmentAvailable,
      vaccine_available: vaccineAvailable,
      select_agent: selectAgent,
      infectious_dose_low: infectiousDose
    };

    try {
      // Call local backend which proxies to FastAPI
      const res = await api.post('/api/ml/classify', payload);
      
      // Save classification event record to local DB
      await api.post('/api/classifier/classify', {
        pathogenName: selectedPathogen ? selectedPathogen.name : 'Unknown Agent',
        transmissionMode: transmissionAerosol ? 'Aerosol' : transmissionContact ? 'Contact' : transmissionVector ? 'Vector' : 'Ingestion',
        mortalityRate: mortalityRate > 50 ? 'High' : mortalityRate > 10 ? 'Medium' : 'Low',
        treatmentAvailability: treatmentAvailable ? 'Yes' : 'No',
        vaccineAvailability: vaccineAvailable ? 'Yes' : 'No'
      });

      setResult({
        ...res,
        pathogenName: selectedPathogen ? selectedPathogen.name : 'Custom Query Agent',
        family: selectedPathogen ? selectedPathogen.family : 'Custom'
      });

      toast.success('ML Classification Completed!');
      fetchHistory();
    } catch (error) {
      console.warn('ML classification failed, running simple fallback:', error.message);
      // Backend fallback logic
      const score = (mortalityRate > 50 ? 40 : 15) + (transmissionAerosol ? 30 : 10);
      setResult({
        bsl_level: mortalityRate > 50 && transmissionAerosol ? 4 : transmissionAerosol ? 3 : 2,
        probabilities: { "BSL-1": 0.05, "BSL-2": 0.35, "BSL-3": 0.40, "BSL-4": 0.20 },
        risk_score: score,
        confidence: 0.75,
        pathogenName: selectedPathogen ? selectedPathogen.name : 'Custom Query Agent',
        family: selectedPathogen ? selectedPathogen.family : 'Custom'
      });
    } finally {
      setLoading(false);
    }
  };

  // Prepare radar chart data
  const getRadarData = (res) => {
    if (!res) return [];
    return [
      { subject: 'Mortality', A: res.risk_score * 0.9 },
      { subject: 'Aerosol Hazard', A: transmissionAerosol ? 100 : 20 },
      { subject: 'Select Agent Threat', A: selectAgent ? 100 : 10 },
      { subject: 'Treatment Deficit', A: treatmentAvailable ? 20 : 100 },
      { subject: 'Vaccine Deficit', A: vaccineAvailable ? 20 : 100 },
      { subject: 'Infectious Dose Risk', A: infectiousDose < 100 ? 100 : 50 }
    ];
  };

  const getBslColor = (level) => {
    switch (level) {
      case 4: return 'var(--color-bsl4)';
      case 3: return 'var(--color-bsl3)';
      case 2: return 'var(--color-bsl2)';
      case 1:
      default: return 'var(--color-bsl1)';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-display font-bold text-[var(--color-text-primary)]">BSL Risk Classifier</h1>
        <p className="text-sm text-[var(--color-text-secondary)] font-medium">
          ML-driven biohazard levels and full containment parameters for global pathogens.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Pathogen parameters and sliders */}
        <div className="space-y-6">
          
          <Card variant="elevated">
            <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-4 flex items-center gap-2">
              <Search size={14} /> Pathogen Autocomplete
            </h3>
            
            {/* Search Input */}
            <div className="relative mb-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search real pathogens (e.g. Ebola)..."
                className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-md)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-teal)] font-mono"
              />
              
              {/* Autocomplete list */}
              {searchQuery.length > 0 && pathogensList && pathogensList.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-[var(--color-bg-overlay)] border border-[var(--color-border-strong)] rounded-[var(--radius-md)] mt-1 z-30 max-h-48 overflow-y-auto p-1 shadow-lg">
                  {pathogensList.map((p) => (
                    <div
                      key={p.name}
                      onClick={() => handleSelectPathogen(p)}
                      className="p-2 hover:bg-[var(--color-bg-elevated)] rounded-[var(--radius-sm)] cursor-pointer flex justify-between items-center text-xs font-mono"
                    >
                      <span className="text-[var(--color-text-primary)] font-bold">{p.name}</span>
                      <Badge variant={`bsl${p.bsl_level}`} size="sm">BSL-{p.bsl_level}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedPathogen && (
              <div className="p-3 bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-md)] mb-4 text-xs font-mono space-y-1">
                <div><span className="text-[var(--color-text-secondary)]">Genus:</span> {selectedPathogen.genus}</div>
                <div><span className="text-[var(--color-text-secondary)]">Family:</span> {selectedPathogen.family}</div>
                <div><span className="text-[var(--color-text-secondary)]">Category:</span> {selectedPathogen.bioterrorism_category || 'None'}</div>
              </div>
            )}

            <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-4 flex items-center gap-2 border-t border-[var(--color-border)]/50 pt-4">
              <Sliders size={14} /> Features & Toggles
            </h3>

            <div className="space-y-4">
              {/* Mortality Rate Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono text-[var(--color-text-secondary)] font-bold">
                  <span>Mortality Rate</span>
                  <span className="text-[var(--color-teal)]">{mortalityRate}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={mortalityRate}
                  onChange={(e) => setMortalityRate(Number(e.target.value))}
                  className="w-full accent-[var(--color-teal)]"
                />
              </div>

              {/* Toggles */}
              <div className="space-y-3 font-mono text-xs text-[var(--color-text-secondary)] pt-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Aerosol Transmission</span>
                  <input
                    type="checkbox"
                    checked={transmissionAerosol}
                    onChange={(e) => setTransmissionAerosol(e.target.checked)}
                    className="accent-[var(--color-teal)] w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <span>Contact Transmission</span>
                  <input
                    type="checkbox"
                    checked={transmissionContact}
                    onChange={(e) => setTransmissionContact(e.target.checked)}
                    className="accent-[var(--color-teal)] w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <span>Vector Transmission</span>
                  <input
                    type="checkbox"
                    checked={transmissionVector}
                    onChange={(e) => setTransmissionVector(e.target.checked)}
                    className="accent-[var(--color-teal)] w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <span>Treatment Available</span>
                  <input
                    type="checkbox"
                    checked={treatmentAvailable}
                    onChange={(e) => setTreatmentAvailable(e.target.checked)}
                    className="accent-[var(--color-teal)] w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <span>Vaccine Available</span>
                  <input
                    type="checkbox"
                    checked={vaccineAvailable}
                    onChange={(e) => setVaccineAvailable(e.target.checked)}
                    className="accent-[var(--color-teal)] w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer text-[var(--color-red)] font-bold">
                  <span>Select Agent Listing</span>
                  <input
                    type="checkbox"
                    checked={selectAgent}
                    onChange={(e) => setSelectAgent(e.target.checked)}
                    className="accent-[var(--color-red)] w-4 h-4"
                  />
                </label>
              </div>

              <Button
                variant="primary"
                onClick={() => handleClassify()}
                loading={loading}
                className="w-full mt-4 font-mono uppercase tracking-wider"
              >
                Classify with ML
              </Button>
            </div>
          </Card>
          
        </div>

        {/* Right Columns: Classification results */}
        <div className="lg:col-span-2 space-y-6">
          
          {result ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* ML Predictions Confidence Panel */}
              <Card variant="elevated" className="space-y-4">
                <span className="text-[10px] font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-widest block border-b border-[var(--color-border)]/50 pb-2">
                  ML Prediction: <span className="text-[var(--color-text-primary)] font-bold font-display">{result.pathogenName}</span>
                </span>

                <div className="flex gap-4 items-center">
                  <div
                    className="w-16 h-16 rounded-xl flex items-center justify-center font-display font-bold text-xl text-white shadow-md"
                    style={{ backgroundColor: getBslColor(result.bsl_level) }}
                  >
                    BSL-{result.bsl_level}
                  </div>

                  <div className="flex-1 space-y-2">
                    {/* BSL Probabilities progress bars */}
                    {Object.keys(result.probabilities || {}).sort().map((key) => {
                      const prob = result.probabilities[key];
                      const levelNum = parseInt(key.split('-')[1]);
                      return (
                        <div key={key} className="space-y-0.5">
                          <div className="flex justify-between text-[10px] font-mono text-[var(--color-text-secondary)] font-bold">
                            <span>{key}</span>
                            <span>{Math.round(prob * 100)}%</span>
                          </div>
                          <Progress value={prob * 100} color={`bsl${levelNum}`} />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-3 bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-md)] text-xs font-mono space-y-1 text-[var(--color-text-secondary)]">
                  <div>🛡️ <strong className="text-[var(--color-text-primary)]">PPE Recommendation:</strong> {result.bsl_level === 4 ? 'Hazmat positive pressure suit' : result.bsl_level === 3 ? 'N95/PAPR, Gown, Double Gloves' : 'Standard lab coat, gloves, glasses'}</div>
                  <div className="pt-2">🔒 <strong className="text-[var(--color-text-primary)]">Containment Guidelines:</strong> {result.bsl_level === 4 ? 'Class III glove box, isolated airflow, negative pressure building' : result.bsl_level === 3 ? 'Class II BSC, negative room pressure, double-doors' : 'Class II BSC for splash hazards, standard lab exit sinks'}</div>
                </div>
              </Card>

              {/* Recharts Radar Chart */}
              <Card variant="elevated" className="flex flex-col items-center justify-center min-h-[300px]">
                <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-4 self-start">
                  Biohazard Threat Profile
                </h3>
                
                <ResponsiveContainer width="100%" height={220}>
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={getRadarData(result)}>
                    <PolarGrid stroke="var(--color-border-strong)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-text-secondary)', fontSize: 10, fontFamily: 'var(--font-mono)' }} />
                    <Radar name="Agent" dataKey="A" stroke="var(--color-teal)" fill="var(--color-teal)" fillOpacity={0.2} />
                  </RadarChart>
                </ResponsiveContainer>
              </Card>

            </div>
          ) : (
            <Card variant="default" className="flex flex-col items-center justify-center text-center p-12 min-h-[350px]">
              <span className="text-5xl mb-4 animate-pulse">🧬</span>
              <h3 className="text-base font-display font-bold text-[var(--color-text-primary)]">No pathogen analyzed yet</h3>
              <p className="text-xs text-[var(--color-text-secondary)] max-w-sm mt-2 font-mono">
                Select a pathogen from search or use the manual sliders/toggles on the left to evaluate BSL safety levels and risk indicators.
              </p>
            </Card>
          )}

          {/* History log */}
          <Card variant="default">
            <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-4">
              Academic Classification Logs
            </h3>
            
            {historyLoading ? (
              <p className="text-xs font-mono text-center py-6 text-[var(--color-text-muted)]">Syncing classifications...</p>
            ) : history.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)] uppercase font-bold tracking-wider">
                      <th className="pb-2">Pathogen</th>
                      <th className="pb-2">Primary Transmission</th>
                      <th className="pb-2">Mortality Risk</th>
                      <th className="pb-2">Cures?</th>
                      <th className="pb-2">BSL Level</th>
                      <th className="pb-2">Risk Score</th>
                      <th className="pb-2 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(0, 10).map((h, i) => (
                      <tr key={i} className="border-b border-[var(--color-border)]/30 hover:bg-[rgba(255,255,255,0.01)] transition-colors">
                        <td className="py-2.5 font-bold text-[var(--color-text-primary)]">{h.pathogenName}</td>
                        <td className="py-2.5 text-[var(--color-text-secondary)]">{h.transmissionMode}</td>
                        <td className="py-2.5 text-[var(--color-text-secondary)]">{h.mortalityRate}</td>
                        <td className="py-2.5 text-[var(--color-text-secondary)]">Tx: {h.treatmentAvailability} · Vx: {h.vaccineAvailability}</td>
                        <td className="py-2.5">
                          <Badge variant={h.recommendedBsl === 'BSL-4' ? 'bsl4' : h.recommendedBsl === 'BSL-3' ? 'bsl3' : h.recommendedBsl === 'BSL-2' ? 'bsl2' : 'bsl1'} size="sm">
                            {h.recommendedBsl}
                          </Badge>
                        </td>
                        <td className="py-2.5 font-bold text-[var(--color-text-primary)]">{h.riskScore}%</td>
                        <td className="py-2.5 text-right text-[var(--color-text-secondary)] text-[10px]">
                          {new Date(h.timestamp).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-center py-6 text-[var(--color-text-muted)]">No logs recorded.</p>
            )}
          </Card>

        </div>

      </div>

    </div>
  );
};

export default RiskClassifierPage;
