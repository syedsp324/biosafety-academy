import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import QuizCard from '../components/QuizCard';
import { modData } from './TrainingPage';

const quizzesDatabase = {
  'module-0': [
    {
      text: 'Which PPE must always be worn when working with BSL-2 pathogens?',
      options: [
        'Lab coat, gloves, and eye protection',
        'Gloves only',
        'Lab coat only',
        'Full hazmat suit'
      ],
      correctIndex: 0,
      explanation: 'BSL-2 work mandates a protective laboratory coat, disposable gloves, and safety eyewear.'
    },
    {
      text: 'When doffing (removing) PPE, what is the correct sequence to prevent self-contamination?',
      options: [
        'Respirator, gloves, gown, eye protection',
        'Gloves, gown, eye protection, respirator',
        'Gown, gloves, respirator, eye protection',
        'Sequence does not matter'
      ],
      correctIndex: 1,
      explanation: 'Gloves are removed first (most contaminated), followed by gown, eye protection, and finally the respirator (outside the room).'
    },
    {
      text: 'Which respirator is required for general work in a BSL-3 laboratory?',
      options: [
        'Simple surgical mask',
        'N95 respirator or PAPR',
        'Half-face chemical cartridge mask',
        'No respirator is required'
      ],
      correctIndex: 2,
      explanation: 'BSL-3 laboratories require respiratory protection such as fit-tested N95 masks, P100s, or Powered Air-Purifying Respirators (PAPR).'
    },
    {
      text: 'For which hazard are thick neoprene gloves preferred over thin disposable nitrile gloves?',
      options: [
        'Handling clean cell culture media',
        'Microscope usage',
        'Handling concentrated corrosive chemicals',
        'Autoclave bag unloading'
      ],
      correctIndex: 2,
      explanation: 'Thick neoprene or chemical-resistant gloves are preferred for concentrated acids and solvents; thin nitrile is for biological contamination barrier.'
    },
    {
      text: 'When should safety goggles be chosen over standard safety glasses?',
      options: [
        'To prevent glare',
        'When there is a risk of liquid splashes or aerosols entering from the sides',
        'Always, safety glasses are never allowed',
        'Goggles are only for cosmetic reasons'
      ],
      correctIndex: 1,
      explanation: 'Goggles provide a tight seal around the eyes, protecting against splashes and aerosols; safety glasses only protect from direct impacts.'
    }
  ],
  'module-1': [
    {
      text: 'What color container/bag is designated for infectious sharps waste?',
      options: [
        'Yellow rigid sharps container',
        'Red biohazard bag',
        'Black general waste bin',
        'Green recycling bin'
      ],
      correctIndex: 0,
      explanation: 'Infectious sharps must go into rigid, puncture-resistant, yellow/red containers.'
    },
    {
      text: 'Autoclave decontamination of biohazardous waste requires a minimum temperature and time of:',
      options: [
        '100°C for 30 minutes',
        '121°C for 15–30 minutes at 15 psi',
        '80°C for 60 minutes',
        '150°C for 5 minutes'
      ],
      correctIndex: 1,
      explanation: 'Standard autoclave decontamination operates at 121°C (250°F) under pressure for 15-30 minutes.'
    },
    {
      text: 'Which type of waste should NEVER be autoclaved due to toxic gas release?',
      options: [
        'Bacterial agar plates',
        'Contaminated paper towels',
        'Volatile chemicals or radiological waste',
        'Disposable plastic pipettes'
      ],
      correctIndex: 2,
      explanation: 'Chemical and radioactive wastes must never be autoclaved because heat vaporizes chemicals, creating highly toxic inhalation hazards.'
    },
    {
      text: 'Where should solid non-sharp biohazardous waste (like culture plates) be disposed?',
      options: [
        'Black general trash bag',
        'Red/orange biohazard autoclave bag',
        'Rigid blue chemical drum',
        'Recycling bins'
      ],
      correctIndex: 1,
      explanation: 'Solid biological waste like culture plates must go in labeled red/orange biohazard bags for autoclaving or incineration.'
    },
    {
      text: 'Who must sign biohazardous waste manifests before waste leaves the facility?',
      options: [
        'Any lab staff member',
        'The waste contractor only',
        'The designated biosafety officer',
        'The facility manager'
      ],
      correctIndex: 2,
      explanation: 'The Biosafety Officer or authorized safety representative must sign manifests to ensure compliance and chain of custody.'
    }
  ],
  'module-2': [
    {
      text: 'Work with agents associated with human disease that pose moderate hazards is classified as:',
      options: [
        'BSL-1',
        'BSL-2',
        'BSL-3',
        'BSL-4'
      ],
      correctIndex: 1,
      explanation: 'BSL-2 is designated for agents of moderate hazard associated with human disease (e.g., Salmonella, Hepatitis B).'
    },
    {
      text: 'Class II biological safety cabinets provide protection for:',
      options: [
        'The operator only',
        'The environment only',
        'The product/cultures only',
        'The operator, the environment, and the product/cultures'
      ],
      correctIndex: 3,
      explanation: 'Class II cabinets use laminar air flow and HEPA filtration to protect the user, environment, and sample product simultaneously.'
    },
    {
      text: 'What is the primary difference between a BSL-3 and a BSL-4 facility?',
      options: [
        'BSL-4 has autoclaves, BSL-3 does not',
        'BSL-4 requires positive pressure suits or Class III glove boxes, BSL-3 does not',
        'BSL-3 has access restrictions, BSL-4 does not',
        'BSL-4 is only for plants'
      ],
      correctIndex: 1,
      explanation: 'BSL-4 containment requires full-body positive pressure air-supplied suits or work inside gastight Class III glove-box cabinets.'
    },
    {
      text: 'In negative pressure laboratories, which direction does the air flow?',
      options: [
        'From the laboratory space out into clean corridors',
        'From clean corridors into the laboratory space',
        'Air flows circularly with no exchange',
        'Out through the open windows'
      ],
      correctIndex: 1,
      explanation: 'Negative pressure ensures that air flows into the containment lab from adjacent clean areas, preventing pathogens from drifting outwards.'
    },
    {
      text: 'Which containment boundary is considered "primary containment"?',
      options: [
        'The laboratory building exterior walls',
        'Biological Safety Cabinets and sealed centrifuge rotors',
        'The double-door entry locks',
        'Gloves and lab coats only'
      ],
      correctIndex: 1,
      explanation: 'Primary containment protects the immediate workspace and operator (e.g., biosafety cabinets, sealed rotors); secondary containment is the facility room design.'
    }
  ],
  'module-3': [
    {
      text: 'If a liquid biohazard culture spills outside a BSC, what is the immediate first action?',
      options: [
        'Wipe it up quickly with dry paper towels',
        'Hold breath, alert others, and evacuate the room immediately',
        'Pour liquid bleach directly onto the spill',
        'Report to the director before doing anything'
      ],
      correctIndex: 1,
      explanation: 'For spills outside containment, hold your breath, alert others, evacuate immediately to prevent aerosol inhalation, and wait 30 minutes.'
    },
    {
      text: 'For a needlestick injury in a BSL-2 lab, what is the correct first-aid procedure?',
      options: [
        'Apply a tight tourniquet above the wound',
        'Suck the wound with mouth to draw out pathogen',
        'Wash under running water and soap, encouraging light bleeding',
        'Pour 70% ethanol directly into the wound'
      ],
      correctIndex: 2,
      explanation: 'First aid for needlesticks is immediate flushing under running tap water, washing with soap, and encouraging bleeding to wash out pathogens.'
    },
    {
      text: 'How long should you allow disinfectant-soaked towels to sit on a culture spill before cleaning?',
      options: [
        'Clean it up immediately',
        'Allow 15–20 minutes of contact time',
        'Wait 5 hours',
        'Wait overnight'
      ],
      correctIndex: 1,
      explanation: 'Liquid spills require adequate chemical contact time (usually 15-20 minutes) to fully decontaminate target pathogens.'
    },
    {
      text: 'In the event of a laboratory fire, what is the priority order of actions?',
      options: [
        'Rescue people, activate fire alarm, evacuate, secure biohazards if safe',
        'Fight the fire first, then alert others',
        'Run out silently without alerting others to prevent panic',
        'Decontaminate the lab benches before exiting'
      ],
      correctIndex: 0,
      explanation: 'Life safety is first: rescue personnel, sound fire alarm, secure open biological samples only if safe to do so instantly, then evacuate.'
    },
    {
      text: 'Within what timeframe must a biosafety exposure incident be reported to the Biosafety Officer?',
      options: [
        'At the end of the semester',
        'Within 1 week',
        'Immediately or within 24 hours of the occurrence',
        'Only if symptoms appear'
      ],
      correctIndex: 2,
      explanation: 'All biological exposure or containment breach incidents must be reported immediately or within 24 hours to initiate prophylaxis and tracking.'
    }
  ]
};

const QuizPage = () => {
  const { refreshUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Load selected module from router state, defaulting to 0
  const initialIndex = location.state?.selectedModuleIndex !== undefined
    ? location.state.selectedModuleIndex
    : 0;

  const [activeModuleIdx, setActiveModuleIdx] = useState(initialIndex);
  const [answered, setAnswered] = useState([false, false, false, false, false]);
  const [correct, setCorrect] = useState([false, false, false, false, false]);
  const [selectedOptions, setSelectedOptions] = useState([-1, -1, -1, -1, -1]);
  
  const [quizFinished, setQuizFinished] = useState(false);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const activeModule = modData[activeModuleIdx];
  const questions = quizzesDatabase[activeModule.id] || [];

  const handlePickOption = (qIdx, optIdx, isCorrect) => {
    const newAnswered = [...answered];
    const newCorrect = [...correct];
    const newSelected = [...selectedOptions];

    newAnswered[qIdx] = true;
    newCorrect[qIdx] = isCorrect;
    newSelected[qIdx] = optIdx;

    setAnswered(newAnswered);
    setCorrect(newCorrect);
    setSelectedOptions(newSelected);
  };

  const handleSubmitQuiz = async () => {
    const totalAnswered = answered.filter(Boolean).length;
    if (totalAnswered < 5) {
      alert('Please answer all 5 questions before submitting.');
      return;
    }

    setSubmitting(true);
    const scoreVal = correct.filter(Boolean).length;
    const scorePct = Math.round((scoreVal / 5) * 100);

    try {
      const res = await api.post('/api/quiz/attempts', {
        moduleTitle: activeModule.title,
        moduleId: activeModule.id,
        score: scorePct,
        correctAnswersCount: scoreVal,
        totalQuestionsCount: 5
      });

      setResult(res);
      setQuizFinished(true);
      
      // Refresh user context (updates XP and completed modules)
      await refreshUser();
    } catch (error) {
      alert('Error submitting quiz answers: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetQuiz = () => {
    setAnswered([false, false, false, false, false]);
    setCorrect([false, false, false, false, false]);
    setSelectedOptions([-1, -1, -1, -1, -1]);
    setQuizFinished(false);
    setResult(null);
  };

  const handleModuleChange = (idx) => {
    setActiveModuleIdx(idx);
    setAnswered([false, false, false, false, false]);
    setCorrect([false, false, false, false, false]);
    setSelectedOptions([-1, -1, -1, -1, -1]);
    setQuizFinished(false);
    setResult(null);
  };

  return (
    <div className="space-y-6 animate-fadeIn font-space">
      
      {/* Tab select row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-biosafe-text leading-tight">Knowledge Quiz</h1>
          <p className="text-xs md:text-sm text-biosafe-muted mt-0.5">Select a module below to test your compliance knowledge.</p>
        </div>

        {/* Module select dropdown */}
        <select
          value={activeModuleIdx}
          onChange={(e) => handleModuleChange(Number(e.target.value))}
          className="px-3 py-2 border border-biosafe-border rounded-biosafe-sm bg-white focus:outline-none focus:border-biosafe-green focus:ring-2 focus:ring-biosafe-green/10 text-xs md:text-sm font-semibold text-biosafe-text"
        >
          {modData.map((mod, idx) => (
            <option key={idx} value={idx}>
              {mod.title.split(' — ')[0]}
            </option>
          ))}
        </select>
      </div>

      {/* Main quiz interface */}
      {!quizFinished ? (
        <div className="space-y-4">
          <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 flex justify-between items-center text-xs md:text-sm">
            <span className="font-bold text-biosafe-text">Active Quiz: {activeModule.title}</span>
            <span className="font-semibold text-biosafe-muted">Progress: {answered.filter(Boolean).length} / 5 answered</span>
          </div>

          <div className="space-y-4">
            {questions.map((q, idx) => (
              <QuizCard
                key={idx}
                question={q}
                questionIndex={idx}
                totalQuestions={5}
                answered={answered[idx]}
                correct={correct[idx]}
                selectedOption={selectedOptions[idx]}
                onPick={handlePickOption}
              />
            ))}
          </div>

          {/* Action Row */}
          <div className="flex gap-3 pt-4 border-t border-biosafe-border/60">
            <button
              onClick={handleSubmitQuiz}
              disabled={submitting}
              className="px-5 py-2.5 bg-biosafe-green-dark text-white font-bold text-xs md:text-sm rounded-biosafe-sm hover:opacity-90 transition-all cursor-pointer shadow-sm disabled:opacity-40"
            >
              {submitting ? 'Submitting Score...' : '✅ Submit Answers'}
            </button>
            <button
              onClick={handleResetQuiz}
              className="px-5 py-2.5 bg-white border border-biosafe-border text-biosafe-muted hover:bg-neutral-50 hover:text-biosafe-text font-bold text-xs md:text-sm rounded-biosafe-sm transition-all cursor-pointer"
            >
              🔄 Reset Questions
            </button>
          </div>
        </div>
      ) : (
        /* Quiz Finished Score Display */
        <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-8 text-center max-w-lg mx-auto shadow-sm animate-scaleIn">
          <div className="text-5xl mb-4">
            {result?.isPassing ? '🏆' : '📖'}
          </div>
          
          <h2 className="text-xl md:text-2xl font-bold text-biosafe-text leading-tight mb-2">
            Quiz Result: {result?.isPassing ? 'Assessment Passed' : 'Review Required'}
          </h2>
          
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-biosafe-green text-biosafe-green-dark text-lg font-bold font-mono mb-4 bg-biosafe-green-light">
            {correct.filter(Boolean).length * 20}%
          </div>
          
          <p className="text-xs md:text-sm text-biosafe-muted leading-relaxed mb-6">
            You answered <span className="font-bold text-biosafe-text">{correct.filter(Boolean).length} out of 5</span> questions correctly, earning <span className="font-bold text-biosafe-green-dark">+{result?.xpEarned} XP</span>.
            {result?.isPassing 
              ? ' Outstanding! This module has been marked as completed on your pathway.' 
              : ' A minimum score of 80% (4/5) is required to pass the module. Please review the lessons and try again.'}
          </p>

          <div className="flex justify-center gap-3">
            <button
              onClick={handleResetQuiz}
              className="px-4 py-2 bg-white border border-biosafe-border text-biosafe-muted hover:bg-neutral-50 hover:text-biosafe-text font-bold text-xs md:text-sm rounded-biosafe-sm transition-all cursor-pointer"
            >
              🔄 Try Again
            </button>
            
            <button
              onClick={() => navigate('/simulator')}
              className="px-4 py-2 bg-biosafe-green-dark text-white font-bold text-xs md:text-sm rounded-biosafe-sm hover:opacity-90 transition-all cursor-pointer shadow-sm"
            >
              🧠 Try AI Simulator
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default QuizPage;
