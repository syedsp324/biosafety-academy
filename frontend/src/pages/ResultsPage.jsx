import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import ScoreChart from '../components/ScoreChart';

const ResultsPage = () => {
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [simAttempts, setSimAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('quizzes');
  const [expandedSimIdx, setExpandedSimIdx] = useState(-1);

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        const [quizzes, sims] = await Promise.all([
          api.get('/api/quiz/attempts'),
          api.get('/api/simulator/attempts')
        ]);
        setQuizAttempts(quizzes);
        setSimAttempts(sims);
      } catch (error) {
        console.error('Error fetching attempts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAttempts();
  }, []);

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <div className="flex gap-1.5 items-center justify-center text-biosafe-muted text-xs font-semibold">
          <div className="w-2 h-2 bg-biosafe-green rounded-full animate-ping"></div>
          Syncing performance files...
        </div>
      </div>
    );
  }

  // Calculate statistics
  const totalQuizCount = quizAttempts.length;
  let avgQuizScore = 0;
  let highestQuizScore = 0;

  if (totalQuizCount > 0) {
    const total = quizAttempts.reduce((sum, item) => sum + (item.score || 0), 0);
    avgQuizScore = Math.round(total / totalQuizCount);
    highestQuizScore = Math.max(...quizAttempts.map(q => q.score || 0));
  }

  const totalSimCount = simAttempts.length;
  let avgSimScore = 0;
  let highestSimScore = 0;

  if (totalSimCount > 0) {
    const total = simAttempts.reduce((sum, item) => sum + (item.score || 0), 0);
    avgSimScore = Math.round(total / totalSimCount);
    highestSimScore = Math.max(...simAttempts.map(s => s.score || 0));
  }

  return (
    <div className="space-y-6 animate-fadeIn font-space">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-biosafe-text leading-tight">Results & Analytics</h1>
        <p className="text-xs md:text-sm text-biosafe-muted mt-0.5 font-space">
          Analyze your historical compliance quiz grades and AI emergency response sub-scores.
        </p>
      </div>

      {/* Aggregate stats dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-biosafe-border p-4 rounded-biosafe-lg shadow-sm">
          <span className="text-[10px] font-bold text-biosafe-muted uppercase tracking-wider block">Quiz Count</span>
          <p className="text-xl font-bold text-biosafe-text mt-1">{totalQuizCount} tests</p>
        </div>
        
        <div className="bg-white border border-biosafe-border p-4 rounded-biosafe-lg shadow-sm">
          <span className="text-[10px] font-bold text-biosafe-muted uppercase tracking-wider block">Average Quiz Score</span>
          <p className="text-xl font-bold text-biosafe-green-dark mt-1">{avgQuizScore}%</p>
          <span className="text-[9px] text-biosafe-muted mt-0.5 block">High score: {highestQuizScore}%</span>
        </div>

        <div className="bg-white border border-biosafe-border p-4 rounded-biosafe-lg shadow-sm">
          <span className="text-[10px] font-bold text-biosafe-muted uppercase tracking-wider block">Sim Scenarios</span>
          <p className="text-xl font-bold text-biosafe-text mt-1">{totalSimCount} runs</p>
        </div>

        <div className="bg-white border border-biosafe-border p-4 rounded-biosafe-lg shadow-sm">
          <span className="text-[10px] font-bold text-biosafe-muted uppercase tracking-wider block">Average Sim Score</span>
          <p className="text-xl font-bold text-biosafe-coral mt-1">{avgSimScore}%</p>
          <span className="text-[9px] text-biosafe-muted mt-0.5 block">High score: {highestSimScore}%</span>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <ScoreChart attempts={quizAttempts} title="Quiz Score Progression" />
        <ScoreChart attempts={simAttempts} title="AI Simulator Progression" />
      </div>

      {/* Tabs list selector */}
      <div className="border-b border-biosafe-border">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('quizzes')}
            className={`pb-2.5 text-xs md:text-sm font-bold border-b-2 cursor-pointer transition-all ${
              activeTab === 'quizzes' 
                ? 'border-biosafe-green text-biosafe-green-dark' 
                : 'border-transparent text-biosafe-muted hover:text-biosafe-text'
            }`}
          >
            📋 Quiz Attempts List ({totalQuizCount})
          </button>
          
          <button
            onClick={() => setActiveTab('simulators')}
            className={`pb-2.5 text-xs md:text-sm font-bold border-b-2 cursor-pointer transition-all ${
              activeTab === 'simulators' 
                ? 'border-biosafe-green text-biosafe-green-dark' 
                : 'border-transparent text-biosafe-muted hover:text-biosafe-text'
            }`}
          >
            🧠 AI Evaluations History ({totalSimCount})
          </button>
        </div>
      </div>

      {/* Tabs Content */}
      <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm">
        {activeTab === 'quizzes' ? (
          /* Quizzes Attempt List */
          totalQuizCount > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs md:text-sm">
                <thead>
                  <tr className="border-b border-biosafe-border text-biosafe-muted text-[10px] uppercase font-bold tracking-wider">
                    <th className="pb-2">Quiz Module</th>
                    <th className="pb-2">Correct Answers</th>
                    <th className="pb-2">Percentage</th>
                    <th className="pb-2 text-right">Date Submited</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {quizAttempts.map((attempt, i) => (
                    <tr key={i} className="hover:bg-neutral-50/50">
                      <td className="py-2.5 font-bold text-biosafe-text">{attempt.moduleTitle}</td>
                      <td className="py-2.5 text-biosafe-muted">
                        {attempt.correctAnswersCount} / {attempt.totalQuestionsCount} correct
                      </td>
                      <td className="py-2.5">
                        <span className={`font-semibold font-mono ${attempt.score >= 80 ? 'text-biosafe-green-dark' : 'text-biosafe-muted'}`}>
                          {attempt.score}%
                        </span>
                      </td>
                      <td className="py-2.5 text-right text-biosafe-muted text-[10px]">
                        {new Date(attempt.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-xs text-biosafe-muted py-6">No quiz attempts logged. Go to Modules to try a quiz!</p>
          )
        ) : (
          /* Simulator evaluations list with expand details */
          totalSimCount > 0 ? (
            <div className="space-y-3">
              {simAttempts.map((attempt, idx) => {
                const isExpanded = expandedSimIdx === idx;
                const score = attempt.score || 0;
                
                return (
                  <div key={idx} className="border border-biosafe-border/60 rounded-lg overflow-hidden bg-neutral-50/20">
                    <div 
                      onClick={() => setExpandedSimIdx(isExpanded ? -1 : idx)}
                      className="flex justify-between items-center p-3 cursor-pointer hover:bg-neutral-50 transition-colors"
                    >
                      <div>
                        <h4 className="text-xs md:text-sm font-bold text-biosafe-text">
                          {attempt.scenarioTitle} ({attempt.bsl})
                        </h4>
                        <p className="text-[10px] text-biosafe-muted mt-0.5">
                          {new Date(attempt.timestamp).toLocaleDateString()} · Grade: <span className="font-semibold text-biosafe-text">{attempt.grade}</span>
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className={`font-mono text-xs md:text-sm font-bold ${score >= 80 ? 'text-biosafe-green-dark' : score >= 60 ? 'text-biosafe-amber' : 'text-biosafe-red'}`}>
                          {score}%
                        </span>
                        <span className="text-xs text-biosafe-muted">{isExpanded ? '▲' : '▼'}</span>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="p-4 border-t border-biosafe-border bg-white space-y-3 text-xs md:text-sm animate-fadeIn">
                        {/* User response raw text */}
                        <div className="p-3 bg-neutral-50 rounded border text-biosafe-muted italic text-[11px] leading-relaxed">
                          "{attempt.userResponse}"
                        </div>

                        {/* Detailed Sub-Scores progress */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-neutral-50/50 p-2.5 rounded border border-neutral-100">
                          {['completeness_score', 'accuracy_score', 'risk_mitigation_score', 'communication_score'].map((metric, i) => {
                            const subVal = attempt.feedback?.[metric] || 0;
                            const label = metric.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                            
                            return (
                              <div key={i} className="text-center">
                                <span className="text-[9px] text-biosafe-muted font-bold block">{label}</span>
                                <span className="font-mono text-xs font-bold text-biosafe-text mt-0.5 block">{subVal}%</span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Bullets lists */}
                        <div className="space-y-2">
                          <div className="text-biosafe-green-dark">
                            <span className="text-[10px] font-bold uppercase block tracking-wider mb-1">✓ Correct Actions:</span>
                            <ul className="list-disc list-inside space-y-0.5 text-xs text-biosafe-green-mid pl-1">
                              {attempt.feedback?.correct_steps?.map((c, i) => <li key={i}>{c}</li>)}
                            </ul>
                          </div>

                          <div className="text-[#633806]">
                            <span className="text-[10px] font-bold uppercase block tracking-wider mb-1">⚠️ Missed Steps:</span>
                            <ul className="list-disc list-inside space-y-0.5 text-xs text-biosafe-amber pl-1">
                              {attempt.feedback?.missed_steps?.map((m, i) => <li key={i}>{m}</li>)}
                            </ul>
                          </div>

                          <div className="text-biosafe-blue border-t border-neutral-100 pt-2">
                            <span className="text-[10px] font-bold uppercase block tracking-wider mb-0.5">📖 Critical Rule:</span>
                            <p className="text-xs leading-relaxed italic">{attempt.feedback?.key_rule}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-xs text-biosafe-muted py-6">No AI scenario simulator attempts found. Go to AI Simulator to try a run!</p>
          )
        )}
      </div>

    </div>
  );
};

export default ResultsPage;
