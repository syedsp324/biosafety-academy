import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import AIResponsePanel from '../components/AIResponsePanel';

const scenarios = [
  {
    title: 'Culture spill',
    bsl: 'BSL-2',
    icon: '💧',
    urgency: 'High Urgency',
    text: 'You are working alone in a BSL-2 lab when you accidentally knock over a 500 ml flask containing E. coli K12 culture. The flask shatters on the bench, liquid is spreading toward the edge, and you are wearing a lab coat and gloves but no face shield. Describe exactly what you would do, step by step.',
    hints: [
      'I would immediately stop all work and alert nearby personnel...',
      'I would put on additional PPE including face shield before approaching...',
      'I would cover the spill with absorbent material soaked in disinfectant...',
      'I would decontaminate the area and document the incident...'
    ]
  },
  {
    title: 'Needlestick injury',
    bsl: 'BSL-2',
    icon: '🩺',
    urgency: 'Critical Hazard',
    text: 'A colleague has just received a needlestick injury while recapping a syringe used on blood samples from a patient with unknown serology status. They are bleeding from their finger and appear panicked. You are the nearest person. What is the correct immediate response and what follow-up steps must occur?',
    hints: [
      'I would encourage them to immediately wash the wound under running water...',
      'I would remove gloves safely and apply first aid...',
      'I would report to the biosafety officer and occupational health...',
      'I would initiate the post-exposure protocol and document everything...'
    ]
  },
  {
    title: 'Aerosol release',
    bsl: 'BSL-3',
    icon: '💨',
    urgency: 'Critical Exposure',
    text: 'While operating a high-speed centrifuge containing Mycobacterium tuberculosis samples in a BSL-3 lab, you hear a cracking sound and notice a change in the centrifuge\'s sound. You suspect a tube may have broken inside, potentially releasing aerosols. You are wearing full BSL-3 PPE including a respirator. What are your immediate and subsequent actions?',
    hints: [
      'I would immediately hold my breath and step back from the centrifuge...',
      'I would alert all personnel to evacuate and post a warning sign...',
      'I would wait 30 minutes before re-entering to allow aerosols to settle...',
      'I would notify the biosafety officer and complete an incident report...'
    ]
  },
  {
    title: 'Lab fire',
    bsl: 'BSL-2',
    icon: '🔥',
    urgency: 'High Urgency',
    text: 'A small fire has broken out from an overheated heating block near open culture flasks containing Salmonella samples. The fire is small but growing. You are in full lab PPE. There are two other researchers in the lab. The fire alarm has not yet triggered. What do you do?',
    hints: [
      'I would immediately shout a warning and activate the manual fire alarm...',
      'I would close any open culture containers to prevent biohazard release if safe to do so...',
      'I would guide others to evacuate while ensuring no one re-enters...',
      'I would contact biosafety and facilities from outside the lab...'
    ]
  }
];

const SimulatorPage = () => {
  const { user, refreshUser } = useAuth();
  const location = useLocation();

  // Load selected scenario from router state, defaulting to 0
  const initialIndex = location.state?.selectedScenarioIndex !== undefined
    ? location.state.selectedScenarioIndex
    : 0;

  const [activeScIdx, setActiveScIdx] = useState(initialIndex);
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  
  // Custom API key settings (local client-side overrides)
  const [apiKey, setApiKey] = useState(localStorage.getItem('biosafe_groq_key') || '');
  const [apiKeyInputVisible, setApiKeyInputVisible] = useState(!localStorage.getItem('biosafe_groq_key'));

  const activeScenario = scenarios[activeScIdx];
  const progressPct = Math.min(100, Math.round((user.xp / 300) * 100));

  const handleScenarioChange = (idx) => {
    setActiveScIdx(idx);
    setResponse('');
    setEvaluation(null);
  };

  const handleAddChip = (text) => {
    setResponse((prev) => (prev ? `${prev} ${text}` : text));
  };

  const handleEvaluate = async () => {
    const trimmedResp = response.trim();
    if (trimmedResp.length < 20) {
      alert('Please provide a more detailed response (at least 20 characters).');
      return;
    }

    setLoading(true);
    setEvaluation(null);

    try {
      const res = await api.post('/api/simulator/evaluate', {
        scenarioIndex: activeScIdx,
        response: trimmedResp,
        apiKeyOverride: apiKey || undefined
      });
      setEvaluation(res);
      
      // Refresh user profile to sync updated XP
      await refreshUser();
    } catch (error) {
      alert('Evaluation failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const saveLocalKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem('biosafe_groq_key', apiKey.trim());
      alert('Local key saved! (Please note: To secure the key, it is recommended to set GROQ_API_KEY in the backend .env instead).');
      setApiKeyInputVisible(false);
    }
  };

  const clearLocalKey = () => {
    localStorage.removeItem('biosafe_groq_key');
    setApiKey('');
    setApiKeyInputVisible(true);
    alert('Local key cleared.');
  };

  return (
    <div className="space-y-6 animate-fadeIn font-space">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-biosafe-text leading-tight">AI Emergency Simulator</h1>
        <p className="text-xs md:text-sm text-biosafe-muted mt-0.5">
          Put your safety protocols to the test. Write your response, and the AI Biosafety Officer will score you.
        </p>
      </div>

      {/* Groq Key Alert Settings */}
      {apiKeyInputVisible ? (
        <div className="bg-biosafe-amber-light border border-yellow-300 rounded-biosafe-lg p-4 text-xs">
          <label className="block font-bold text-[#633806] mb-1.5 uppercase tracking-wide">
            🔑 AI Evaluation Configuration (Optional)
          </label>
          <p className="text-[#BA7517] leading-relaxed mb-3">
            By default, the server runs a smart local heuristic engine. To use real-time Groq evaluations, either configure <code className="font-mono bg-white px-1.5 py-0.5 rounded border">GROQ_API_KEY</code> in the backend's <code className="font-mono">.env</code> file, or enter a Groq key below.
          </p>
          <div className="flex gap-2">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="gsk-..."
              className="flex-1 px-3 py-1.5 border border-yellow-300 rounded-biosafe-sm bg-white font-mono text-xs focus:outline-none focus:border-biosafe-green"
            />
            <button
              onClick={saveLocalKey}
              className="px-3 py-1.5 bg-biosafe-green-dark text-white font-bold rounded-biosafe-sm hover:opacity-90 transition-all text-xs cursor-pointer shadow-sm"
            >
              Save Key
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-neutral-50 border border-biosafe-border rounded-biosafe-lg p-3 flex justify-between items-center text-xs">
          <span className="text-biosafe-muted font-medium">🔑 Local API Key override active.</span>
          <button onClick={clearLocalKey} className="text-biosafe-red font-bold hover:underline cursor-pointer">
            Clear Key
          </button>
        </div>
      )}

      {/* Scenarios grid selection */}
      <div>
        <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-3">Select Laboratory Scenario</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {scenarios.map((sc, idx) => (
            <div
              key={idx}
              onClick={() => handleScenarioChange(idx)}
              className={`p-3 rounded-biosafe-lg border cursor-pointer hover:-translate-y-0.5 transition-all select-none bg-white ${
                idx === activeScIdx 
                  ? 'border-biosafe-green border-2 bg-biosafe-green-light/20' 
                  : 'border-biosafe-border'
              }`}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-neutral-100 text-lg mb-2">
                {sc.icon}
              </div>
              <h4 className="text-xs font-bold text-biosafe-text leading-snug">{sc.title}</h4>
              <p className="text-[10px] text-biosafe-muted mt-1">{sc.bsl} · {sc.urgency}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Active Scenario Playground */}
      <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 sm:p-6 shadow-sm">
        
        {/* Scenario card */}
        <div className="p-4 bg-biosafe-red-light/40 border border-red-200 rounded-biosafe-lg mb-4">
          <div className="text-[10px] font-bold text-biosafe-red uppercase tracking-wider mb-1">
            🚨 Lab Incident — {activeScenario.bsl} Containment Area
          </div>
          <p className="text-xs md:text-sm text-biosafe-text leading-relaxed font-semibold">
            {activeScenario.text}
          </p>
        </div>

        {/* User response text area */}
        <div className="space-y-3">
          <label className="block text-xs font-bold text-biosafe-muted uppercase tracking-wider">
            Your Emergency Response Action Plan
          </label>
          <textarea
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            disabled={loading}
            rows={5}
            placeholder="Outline your step-by-step actions to mitigate this containment risk..."
            className="w-full px-3 py-2 border border-biosafe-border rounded-biosafe-sm bg-white focus:outline-none focus:border-biosafe-green focus:ring-2 focus:ring-biosafe-green/10 text-xs md:text-sm text-biosafe-text leading-relaxed focus:bg-white"
          />

          {/* Hint Chips */}
          <div>
            <span className="text-[10px] font-bold text-biosafe-muted uppercase tracking-wider block mb-1.5">
              Protocol Action Prompts (Click to append)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {activeScenario.hints.map((hint, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAddChip(hint)}
                  disabled={loading}
                  className="px-2.5 py-1 border border-biosafe-border hover:border-biosafe-green hover:text-biosafe-green-dark rounded-full bg-neutral-50 text-[10px] text-biosafe-muted transition-all duration-150 cursor-pointer disabled:opacity-50"
                >
                  💡 {hint.split(' ').slice(0, 3).join(' ')}...
                </button>
              ))}
            </div>
          </div>

          {/* Action trigger row */}
          <div className="flex gap-3 pt-3">
            <button
              onClick={handleEvaluate}
              disabled={loading}
              className="px-5 py-2.5 bg-biosafe-green-dark text-white font-bold text-xs md:text-sm rounded-biosafe-sm hover:opacity-90 transition-all cursor-pointer shadow-sm disabled:opacity-50 flex items-center gap-1.5"
            >
              {loading ? 'Evaluating...' : '🧠 Evaluate response'}
            </button>
            <button
              onClick={() => handleScenarioChange((activeScIdx + 1) % scenarios.length)}
              disabled={loading}
              className="px-5 py-2.5 bg-white border border-biosafe-border text-biosafe-muted hover:bg-neutral-50 hover:text-biosafe-text font-bold text-xs md:text-sm rounded-biosafe-sm transition-all cursor-pointer disabled:opacity-50"
            >
              Next Scenario ➡️
            </button>
          </div>
        </div>

        {/* AI response panel */}
        {(loading || evaluation) && (
          <AIResponsePanel evaluation={evaluation} loading={loading} />
        )}
      </div>

      {/* Pathway Progress bar footer */}
      <div className="bg-white border border-biosafe-border rounded-biosafe-lg px-4 py-3 flex items-center gap-4">
        <span className="text-[10px] font-bold text-biosafe-muted uppercase tracking-wider min-w-[70px]">
          Pathway Progress
        </span>
        <div className="flex-1 bg-neutral-100 h-1.5 rounded-full overflow-hidden">
          <div 
            className="bg-biosafe-green h-full rounded-full transition-all duration-500" 
            style={{ width: `${progressPct}%` }}
          ></div>
        </div>
        <span className="text-xs font-bold text-biosafe-green-dark">
          {user.xp} / 300 XP
        </span>
      </div>

    </div>
  );
};

export default SimulatorPage;
