import React, { useState, useEffect, useRef } from 'react';
import { clsx } from 'clsx';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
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
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Brain,
  AlertTriangle,
  Play,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';

const SimulatorPage = () => {
  const { user, refreshUser } = useAuth();
  
  // List of scenarios from server
  const [scenarios, setScenarios] = useState([]);
  const [scenariosLoading, setScenariosLoading] = useState(true);
  const [selectedScenarioId, setSelectedScenarioId] = useState(null);
  
  // Active simulation states
  const [activeScenario, setActiveScenario] = useState(null);
  const [simActive, setSimActive] = useState(false);
  const [currentNodeId, setCurrentNodeId] = useState(null);
  const [currentNode, setCurrentNode] = useState(null);
  const [scoreTotal, setScoreTotal] = useState(0);
  const [nodeCount, setNodeCount] = useState(0);
  const [choicesHistory, setChoicesHistory] = useState([]); // [{ prompt, chosenText, correctText, score, feedback }]
  
  // Free text fallback mode
  const [freeTextMode, setFreeTextMode] = useState(false);
  const [freeTextResponse, setFreeTextResponse] = useState('');
  const [freeTextEvaluating, setFreeTextEvaluating] = useState(false);
  
  // Timer settings
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);
  const timerRef = useRef(null);
  
  // Results states
  const [simFinished, setSimFinished] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchScenariosList = async () => {
      try {
        const data = await api.get('/api/simulator/scenarios');
        setScenarios(data);
        if (data.length > 0) {
          setSelectedScenarioId(data[0].id);
        }
      } catch (err) {
        console.error('Error fetching scenarios list:', err);
      } finally {
        setScenariosLoading(false);
      }
    };
    fetchScenariosList();
  }, []);

  const handleStartSim = async (id) => {
    try {
      const fullScenario = await api.get(`/api/simulator/scenarios/${id}`);
      setActiveScenario(fullScenario);
      setSimActive(true);
      setSimFinished(false);
      setFreeTextMode(false);
      setFreeTextResponse('');
      setScoreTotal(0);
      setNodeCount(0);
      setChoicesHistory([]);
      
      const firstNode = fullScenario.nodes[0];
      setCurrentNodeId(firstNode.id);
      setCurrentNode(firstNode);
      
      if (timerEnabled) {
        setTimeLeft(fullScenario.time_pressure_seconds || 300);
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = setInterval(() => {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              clearInterval(timerRef.current);
              handleTimeout();
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
      toast.success(`Simulator started: ${fullScenario.title}`);
    } catch (err) {
      toast.error('Failed to load scenario details: ' + err.message);
    }
  };

  const handleTimeout = () => {
    setSimActive(false);
    setSimFinished(true);
    setEvaluation({
      score: Math.round(scoreTotal / Math.max(1, nodeCount)),
      grade: 'Needs Improvement',
      feedback_text: 'Scenario timed out. Make decisions quicker to ensure containment.',
      missing_categories: ['evacuation'],
      xp: 5
    });
    toast.error('Simulation timed out!');
  };

  const handleSelectOption = async (option) => {
    const isCorrect = option.score >= 20;
    const currentScoreIncrement = option.score;
    const nextScoreTotal = scoreTotal + currentScoreIncrement;
    const nextNodeCount = nodeCount + 1;
    
    setScoreTotal(nextScoreTotal);
    setNodeCount(nextNodeCount);
    
    // Save history entry
    const historyEntry = {
      prompt: currentNode.prompt,
      chosenText: option.text,
      correctText: currentNode.options.reduce((prev, current) => (prev.score > current.score) ? prev : current).text,
      score: option.score,
      feedback: option.feedback
    };
    setChoicesHistory(prev => [...prev, historyEntry]);

    if (isCorrect) {
      toast.success('Safe decision!');
    } else {
      toast.error('Hazardous decision. Containment alert.');
    }

    if (option.next_node === 'node-end' || !activeScenario.nodes.find(n => n.id === option.next_node)) {
      // End simulation
      if (timerRef.current) clearInterval(timerRef.current);
      setSubmitting(true);
      const finalScore = Math.round((nextScoreTotal / (nextNodeCount * 25)) * 100);
      
      try {
        const res = await api.post('/api/simulator/evaluate', {
          scenarioId: activeScenario.id,
          scenarioTitle: activeScenario.title,
          scoreOverride: finalScore
        });
        setEvaluation(res);
        setSimActive(false);
        setSimFinished(true);
        await refreshUser();
      } catch (err) {
        toast.error('Evaluation submit failed: ' + err.message);
      } finally {
        setSubmitting(false);
      }
    } else {
      const nextNode = activeScenario.nodes.find(n => n.id === option.next_node);
      setCurrentNodeId(nextNode.id);
      setCurrentNode(nextNode);
    }
  };

  const handleFreeTextSubmit = async () => {
    const trimmed = freeTextResponse.trim();
    if (trimmed.length < 20) {
      toast.error('Please provide a detailed protocol response (at least 20 chars).');
      return;
    }
    
    setFreeTextEvaluating(true);
    if (timerRef.current) clearInterval(timerRef.current);

    try {
      const res = await api.post('/api/simulator/evaluate', {
        scenarioId: activeScenario.id,
        scenarioTitle: activeScenario.title,
        response: trimmed
      });
      setEvaluation(res);
      setSimActive(false);
      setSimFinished(true);
      await refreshUser();
      toast.success('Response evaluation completed!');
    } catch (err) {
      toast.error('ML Evaluation failed: ' + err.message);
    } finally {
      setFreeTextEvaluating(false);
    }
  };

  // Pie chart results
  const getPieData = () => {
    if (!evaluation) return [];
    return [
      { name: 'Score', value: evaluation.score, color: 'var(--color-teal)' },
      { name: 'Remaining', value: 100 - evaluation.score, color: 'var(--color-bg-elevated)' }
    ];
  };

  // Cohort comparison radar chart
  const getRadarData = () => {
    if (!evaluation) return [];
    return [
      { subject: 'Completeness', You: evaluation.score, Cohort: 75 },
      { subject: 'Accuracy', You: evaluation.score * 0.9, Cohort: 80 },
      { subject: 'Mitigation', You: evaluation.score * 1.1 > 100 ? 100 : evaluation.score * 1.1, Cohort: 72 },
      { subject: 'Communication', You: evaluation.score * 0.8, Cohort: 85 }
    ];
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-display font-bold text-[var(--color-text-primary)]">AI Emergency Simulator</h1>
        <p className="text-sm text-[var(--color-text-secondary)] font-medium">
          Real-time incident response branching scenarios. Contain contamination breaches.
        </p>
      </div>

      {!simActive && !simFinished && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Settings / Scenario selection column */}
          <div className="space-y-6">
            <Card variant="elevated">
              <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-4">
                Configuration Settings
              </h3>
              
              <label className="flex items-center justify-between cursor-pointer font-mono text-xs text-[var(--color-text-secondary)]">
                <span>Enable Timer Pressure</span>
                <input
                  type="checkbox"
                  checked={timerEnabled}
                  onChange={(e) => setTimerEnabled(e.target.checked)}
                  className="accent-[var(--color-teal)] w-4 h-4"
                />
              </label>
            </Card>
            
            <Card variant="default">
              <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-3">
                Emergency Scenarios
              </h3>
              <div className="space-y-2">
                {scenariosLoading ? (
                  <p className="text-xs font-mono text-center py-4 text-[var(--color-text-muted)]">Loading list...</p>
                ) : (
                  scenarios.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSelectedScenarioId(s.id)}
                      className={clsx(
                        "w-full text-left p-3 rounded-[var(--radius-md)] border font-mono text-xs transition-colors flex items-center justify-between",
                        selectedScenarioId === s.id
                          ? "border-[var(--color-teal)] bg-[var(--color-teal-dim)] text-[var(--color-teal)] font-bold"
                          : "border-[var(--color-border)] text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)]"
                      )}
                    >
                      <span>{s.title}</span>
                      <Badge variant={`bsl${s.bsl}`} size="sm">BSL-{s.bsl}</Badge>
                    </button>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Details & Start column */}
          <div className="lg:col-span-2">
            {selectedScenarioId && (
              <Card variant="elevated" className="h-full flex flex-col justify-between p-6">
                <div>
                  <div className="flex justify-between items-center mb-4 border-b border-[var(--color-border)]/50 pb-3">
                    <h3 className="text-sm font-display font-bold text-[var(--color-text-primary)]">
                      Syllabus Case Study details
                    </h3>
                    <Badge variant="ghost" size="sm">300s Limit</Badge>
                  </div>
                  
                  {scenariosLoading ? (
                    <p className="text-xs text-[var(--color-text-secondary)] font-mono">Loading data...</p>
                  ) : (
                    <div className="space-y-4 font-mono text-xs">
                      <div>
                        <strong className="text-[var(--color-text-primary)] uppercase text-[10px] tracking-wider block mb-1">Setting</strong>
                        <p className="text-[var(--color-text-secondary)]">Teaching lab corridors</p>
                      </div>
                      <div>
                        <strong className="text-[var(--color-text-primary)] uppercase text-[10px] tracking-wider block mb-1">Learning Objectives</strong>
                        <ul className="list-disc list-inside space-y-1 text-[var(--color-text-secondary)]">
                          <li>Prioritize coworker safety and alarms</li>
                          <li>Execute bleach periphery contact sequence</li>
                          <li>Log chemical exposure to biosafety boards</li>
                        </ul>
                      </div>
                    </div>
                  )}
                </div>

                <Button
                  variant="primary"
                  onClick={() => handleStartSim(selectedScenarioId)}
                  leftIcon={<Play size={14} />}
                  className="mt-8 font-mono text-xs w-full justify-center"
                >
                  Launch Simulator Scenario
                </Button>
              </Card>
            )}
          </div>
        </div>
      )}

      {simActive && activeScenario && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: floor plan SVG and situation (60%) */}
          <div className="lg:col-span-2 space-y-6">
            <Card variant="elevated" className="space-y-4">
              <div className="flex justify-between items-center border-b border-[var(--color-border)]/50 pb-3">
                <span className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase">
                  {activeScenario.title} — BSL-{activeScenario.bsl} Area
                </span>
                
                {timerEnabled && (
                  <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--color-text-primary)]">
                    <Clock size={14} className="text-[var(--color-teal)]" />
                    <span>{timeLeft}s</span>
                  </div>
                )}
              </div>

              {/* Initial Situation Card */}
              <div className="p-4 bg-[var(--color-red-dim)] border border-[rgba(255,71,87,0.2)] rounded-[var(--radius-md)] text-xs font-mono text-[var(--color-text-primary)] leading-relaxed">
                <span className="text-[9px] font-bold text-[var(--color-red)] uppercase block mb-1">Current Situation:</span>
                {activeScenario.initial_situation}
              </div>

              {/* Dynamic SVG Floor Plan */}
              <div className="w-full h-48 bg-[var(--color-bg-base)] border border-[var(--color-border)] rounded-[var(--radius-md)] flex items-center justify-center p-4">
                <div dangerouslySetInnerHTML={{ __html: activeScenario.floor_plan_svg }} className="w-full h-full max-w-[250px]" />
              </div>
            </Card>
          </div>

          {/* Right: Decision Tree panel / choices (40%) */}
          <div className="space-y-6">
            <Card variant="elevated" className="space-y-4 h-full flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center border-b border-[var(--color-border)]/50 pb-3 mb-4">
                  <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">
                    Mitigation Panel
                  </h3>
                  <div className="text-[10px] font-mono text-[var(--color-teal)] font-bold">
                    Score: {scoreTotal}
                  </div>
                </div>

                {!freeTextMode ? (
                  <div className="space-y-3">
                    <h4 className="text-xs font-display font-bold text-[var(--color-text-primary)] leading-snug mb-2">
                      {currentNode.prompt}
                    </h4>

                    <div className="space-y-2">
                      {currentNode.options.map((opt, i) => (
                        <button
                          key={i}
                          onClick={() => handleSelectOption(opt)}
                          className="w-full text-left p-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-elevated)] hover:bg-[var(--color-bg-overlay)] hover:border-[var(--color-teal)] text-[var(--color-text-primary)] font-mono text-xs transition-all"
                        >
                          {opt.text}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => setFreeTextMode(true)}
                      className="text-[10px] font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-teal)] hover:underline mt-4 block"
                    >
                      Alternative: Write custom protocol essay
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <h4 className="text-xs font-display font-bold text-[var(--color-text-primary)] leading-snug">
                      Write Custom Response Actions:
                    </h4>
                    <textarea
                      rows={6}
                      value={freeTextResponse}
                      onChange={(e) => setFreeTextResponse(e.target.value)}
                      placeholder="Outline your detailed step-by-step containment protocol actions..."
                      className="w-full p-3 bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-md)] text-xs font-mono focus:outline-none focus:border-[var(--color-teal)] text-[var(--color-text-primary)] leading-relaxed"
                    />

                    <div className="flex justify-between items-center pt-2">
                      <button
                        onClick={() => setFreeTextMode(false)}
                        className="text-[10px] font-mono text-[var(--color-text-secondary)] hover:underline"
                      >
                        Back to choices
                      </button>
                      <Button
                        variant="primary"
                        onClick={handleFreeTextSubmit}
                        loading={freeTextEvaluating}
                        className="font-mono text-xs font-bold"
                      >
                        Submit Response
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {simFinished && evaluation && (
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Score Ring */}
            <Card variant="elevated" className="flex flex-col items-center justify-center text-center p-6">
              <span className="text-4xl mb-2">🏆</span>
              <h3 className="text-sm font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-4">
                Incident Grade: {evaluation.grade}
              </h3>

              <div className="relative w-32 h-32 flex items-center justify-center mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={getPieData()}
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={45}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {getPieData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute text-2xl font-display font-extrabold text-[var(--color-text-primary)]">
                  {evaluation.score}%
                </div>
              </div>

              <Badge variant={evaluation.grade === 'Excellent' ? 'teal' : 'amber'} size="md">
                Earned +{evaluation.xp || 15} XP
              </Badge>
            </Card>

            {/* Sub-metrics/Cohort Radar */}
            <Card variant="elevated" className="md:col-span-2 flex flex-col items-center justify-center p-6">
              <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-4 self-start">
                Sub-Metric Calibration vs Cohort
              </h3>
              
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={getRadarData()}>
                  <PolarGrid stroke="var(--color-border-strong)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-text-secondary)', fontSize: 9, fontFamily: 'var(--font-mono)' }} />
                  <Radar name="You" dataKey="You" stroke="var(--color-teal)" fill="var(--color-teal)" fillOpacity={0.2} />
                  <Radar name="Cohort Avg" dataKey="Cohort" stroke="var(--color-blue)" fill="var(--color-blue)" fillOpacity={0.1} />
                </RadarChart>
              </ResponsiveContainer>
            </Card>

          </div>

          {/* Feedback & Choices breakdown */}
          <Card variant="default" className="space-y-4">
            <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider border-b border-[var(--color-border)]/50 pb-2">
              Biosafety Evaluation Summary
            </h3>
            
            <p className="text-sm font-mono text-[var(--color-text-primary)] leading-relaxed italic bg-[var(--color-bg-elevated)] p-4 rounded-[var(--radius-md)] border border-[var(--color-border)]">
              "{evaluation.feedback_text}"
            </p>

            {choicesHistory.length > 0 && (
              <div className="space-y-4 pt-4">
                <h4 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Decision-by-Decision Review
                </h4>
                
                <div className="space-y-3 font-mono text-xs">
                  {choicesHistory.map((step, idx) => {
                    const isGood = step.score >= 20;
                    return (
                      <div key={idx} className="p-3 border border-[var(--color-border)] rounded-[var(--radius-md)] space-y-1 bg-[var(--color-bg-elevated)]/30">
                        <div className="flex justify-between font-bold text-[var(--color-text-primary)]">
                          <span>Step {idx + 1}: {step.prompt}</span>
                          <span className={clsx(isGood ? 'text-[var(--color-teal)]' : 'text-[var(--color-red)]')}>
                            {step.score} / 25
                          </span>
                        </div>
                        <div className="text-[var(--color-text-secondary)] pt-1">
                          👤 <strong className="text-[var(--color-text-primary)]">Your action:</strong> {step.chosenText}
                        </div>
                        {!isGood && (
                          <div className="text-[var(--color-text-secondary)]">
                            💡 <strong className="text-[var(--color-text-primary)]">Optimal action:</strong> {step.correctText}
                          </div>
                        )}
                        <div className="text-[var(--color-text-muted)] text-[11px] italic pt-1">
                          {step.feedback}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {evaluation.missing_categories && evaluation.missing_categories.length > 0 && (
              <div className="pt-2">
                <h4 className="text-[10px] font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-2">
                  Missed / Deficient Action Categories
                </h4>
                <div className="flex flex-wrap gap-2">
                  {evaluation.missing_categories.map((c, i) => (
                    <Badge key={i} variant="red" size="sm">⚠️ {c}</Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-center pt-4">
              <Button
                variant="secondary"
                onClick={() => setSimFinished(false)}
                className="font-mono text-xs font-bold"
              >
                🔄 Choose Another Incident
              </Button>
            </div>
          </Card>
        </div>
      )}

    </div>
  );
};

export default SimulatorPage;
