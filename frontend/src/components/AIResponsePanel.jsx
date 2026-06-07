import React from 'react';

const AIResponsePanel = ({ evaluation, loading }) => {
  if (loading) {
    return (
      <div className="mt-4 p-6 border border-biosafe-border rounded-biosafe-lg bg-[#f8f9f6] flex flex-col items-center justify-center gap-3">
        <div className="flex gap-1.5 items-center justify-center">
          <span className="w-2.5 h-2.5 bg-biosafe-green rounded-full animate-blink"></span>
          <span className="w-2.5 h-2.5 bg-biosafe-green rounded-full animate-blink [animation-delay:0.2s]"></span>
          <span className="w-2.5 h-2.5 bg-biosafe-green rounded-full animate-blink [animation-delay:0.4s]"></span>
        </div>
        <p className="text-xs md:text-sm font-semibold text-biosafe-muted">
          AI Biosafety Officer is evaluating your response details...
        </p>
      </div>
    );
  }

  if (!evaluation) return null;

  // Colors based on score
  const score = evaluation.score || 0;
  const isHigh = score >= 80;
  const isMid = score >= 60;
  
  const scoreColor = isHigh ? 'text-biosafe-green border-biosafe-green' : isMid ? 'text-[#BA7517] border-[#BA7517]' : 'text-biosafe-red border-biosafe-red';
  const progressBg = isHigh ? 'bg-biosafe-green' : isMid ? 'bg-[#BA7517]' : 'bg-biosafe-red';

  const subScores = [
    { label: 'Completeness', score: evaluation.completeness_score || 0 },
    { label: 'Accuracy', score: evaluation.accuracy_score || 0 },
    { label: 'Risk Mitigation', score: evaluation.risk_mitigation_score || 0 },
    { label: 'Communication', score: evaluation.communication_score || 0 }
  ];

  return (
    <div className="mt-4 p-5 md:p-6 border border-biosafe-border rounded-biosafe-lg bg-biosafe-bg animate-fadeIn">
      {/* Overall Score Header */}
      <div className="flex flex-col sm:flex-row items-center gap-5 pb-5 border-b border-biosafe-border">
        {/* Score Ring */}
        <div className={`w-16 h-16 rounded-full border-[3px] flex items-center justify-center text-lg font-bold shrink-0 ${scoreColor} bg-white shadow-sm`}>
          {score}%
        </div>
        
        <div className="text-center sm:text-left">
          <span className="text-[10px] font-bold text-biosafe-muted uppercase tracking-widest">
            AI Officer Evaluation
          </span>
          <h4 className="text-base font-bold text-biosafe-text mt-0.5">
            Grade: <span className="underline decoration-2 decoration-biosafe-green">{evaluation.grade}</span>
          </h4>
          <p className="text-xs text-biosafe-muted mt-1 leading-relaxed">
            {evaluation.overall_feedback}
          </p>
        </div>
      </div>

      {/* Upgraded Sub-Scores Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-b border-biosafe-border">
        {subScores.map((sub, i) => (
          <div key={i} className="bg-white p-3 rounded-lg border border-biosafe-border/60 shadow-sm">
            <div className="flex justify-between items-center text-xs font-bold text-biosafe-text mb-1.5">
              <span>{sub.label}</span>
              <span className="font-mono">{sub.score}%</span>
            </div>
            <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-750`} 
                style={{ 
                  width: `${sub.score}%`,
                  backgroundColor: sub.score >= 80 ? '#1D9E75' : sub.score >= 60 ? '#BA7517' : '#A32D2D'
                }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      {/* Critique Blocks */}
      <div className="space-y-3 pt-5">
        {/* What they did right */}
        {evaluation.correct_steps && evaluation.correct_steps.length > 0 && (
          <div className="p-4 rounded-biosafe-lg border border-green-200 bg-biosafe-green-light/30 text-biosafe-green-dark">
            <h5 className="text-[10px] font-bold uppercase tracking-wider mb-2">✓ Key Safety Actions Taken</h5>
            <ul className="list-disc list-inside space-y-1 text-xs text-biosafe-green-mid">
              {evaluation.correct_steps.map((step, idx) => (
                <li key={idx} className="leading-relaxed">{step}</li>
              ))}
            </ul>
          </div>
        )}

        {/* What they missed */}
        {evaluation.missed_steps && evaluation.missed_steps.length > 0 && (
          <div className="p-4 rounded-biosafe-lg border border-amber-200 bg-biosafe-amber-light/30 text-[#633806]">
            <h5 className="text-[10px] font-bold uppercase tracking-wider mb-2">⚠️ Areas for Improvement</h5>
            <ul className="list-disc list-inside space-y-1 text-xs text-biosafe-amber/90">
              {evaluation.missed_steps.map((step, idx) => (
                <li key={idx} className="leading-relaxed">{step}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Key rule to remember */}
        {evaluation.key_rule && (
          <div className="p-4 rounded-biosafe-lg border border-blue-200 bg-biosafe-blue-light/30 text-biosafe-blue">
            <h5 className="text-[10px] font-bold uppercase tracking-wider mb-1.5">📖 Critical Biosafety Rule</h5>
            <p className="text-xs text-biosafe-blue/90 leading-relaxed font-medium">
              {evaluation.key_rule}
            </p>
          </div>
        )}
      </div>

      {/* XP Toast Notification */}
      {evaluation.xp && (
        <div className="mt-5 flex items-center gap-2 px-3 py-2 bg-biosafe-green-light border border-biosafe-green/30 text-biosafe-green-dark rounded-lg text-xs font-bold animate-bounce shadow-sm">
          <span>⭐</span>
          <span>+{evaluation.xp} XP earned — added to your student profile!</span>
        </div>
      )}
    </div>
  );
};

export default AIResponsePanel;
