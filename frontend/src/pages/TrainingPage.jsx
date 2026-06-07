import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ModuleCard from '../components/ModuleCard';

export const modData = [
  {
    id: 'module-0',
    title: '🛡️ PPE Usage — Module 1',
    duration: '15 min',
    icon: '🛡️',
    lessons: [
      { h: 'Types of PPE in biosafety labs', p: 'Gloves, lab coats, face shields, respirators — when and why each is required.', tags: ['Core', 'BSL 1–4'] },
      { h: 'Donning and doffing procedure', p: 'The correct sequence for putting on and removing PPE to avoid self-contamination.', tags: ['Safety critical'] },
      { h: 'Glove selection by hazard', p: 'Nitrile, latex, neoprene — chemical vs biological resistance explained.', tags: ['Core', 'Required'] },
      { h: 'Respiratory protection', p: 'N95, P100, PAPR — when each is appropriate and how to fit-test.', tags: ['BSL-3 required'] },
      { h: 'Eye and face protection', p: 'Safety glasses vs goggles vs face shields and their splash protection ratings.', tags: ['Core'] }
    ]
  },
  {
    id: 'module-1',
    title: '🗑️ Waste Disposal — Module 2',
    duration: '12 min',
    icon: '🗑️',
    lessons: [
      { h: 'Types of biohazardous waste', p: 'Sharps, liquid biohazards, solid biological waste, and pathological waste classification.', tags: ['Core', 'BSL-2'] },
      { h: 'Autoclave sterilisation', p: 'Temperature, pressure, and cycle time requirements for effective decontamination.', tags: ['Lab skill', 'Required'] },
      { h: 'Segregation and colour coding', p: 'Yellow, orange, red and black bin system used in regulated biomedical facilities.', tags: ['Safety critical'] },
      { h: 'Waste manifests and chain of custody', p: 'Regulations require tracking all hazardous waste from generation to final disposal.', tags: ['Compliance'] }
    ]
  },
  {
    id: 'module-2',
    title: '🔒 Containment — Module 3',
    duration: '20 min',
    icon: '🔒',
    lessons: [
      { h: 'Biosafety levels 1–4', p: 'Characteristics, pathogens, and facility requirements for each containment tier BSL.', tags: ['Core'] },
      { h: 'Biological safety cabinets', p: 'Class I, II, III cabinets — airflow design, laminar flow, and correct usage procedures.', tags: ['Lab skill'] },
      { h: 'Primary vs secondary containment', p: 'The two-barrier system and why both are essential for BSL-2 and above.', tags: ['Core'] },
      { h: 'Decontamination methods', p: 'Autoclaving, chemical disinfection, UV irradiation — efficacy and limitations.', tags: ['Safety critical'] }
    ]
  },
  {
    id: 'module-3',
    title: '⚠️ Emergency Procedures — Module 4',
    duration: '18 min',
    icon: '⚠️',
    lessons: [
      { h: 'Spill response protocol', p: 'Step-by-step spill response for liquid biohazards inside and outside hood containment.', tags: ['Safety critical'] },
      { h: 'Needlestick and sharps injury', p: 'Immediate wound irrigation first aid, exposure reports, and post-exposure prophylaxis.', tags: ['Critical'] },
      { h: 'Fire and evacuation', p: 'Lab-specific fire escape procedures: securing biological threat agents before evacuation.', tags: ['Core'] },
      { h: 'Incident reporting', p: 'How to write formal biosafety incident reports and institutional reporting lines.', tags: ['Compliance'] }
    ]
  }
];

const TrainingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeIdx, setActiveIdx] = useState(0);

  const activeModule = modData[activeIdx];
  const completedModules = user.completedModules || [];

  const handleStartQuiz = () => {
    // Navigate to /quiz and pass active module index in state
    navigate('/quiz', { state: { selectedModuleIndex: activeIdx } });
  };

  const handleStartSimulator = () => {
    // Navigate to /simulator and pass active scenario index in state
    navigate('/simulator', { state: { selectedScenarioIndex: activeIdx } });
  };

  const getTagColor = (tagIdx) => {
    switch (tagIdx % 4) {
      case 0: return 'bg-biosafe-green-light text-biosafe-green-dark border-green-100';
      case 1: return 'bg-biosafe-amber-light text-biosafe-amber border-yellow-200';
      case 2: return 'bg-biosafe-red-light text-biosafe-red border-red-100';
      case 3: return 'bg-biosafe-blue-light text-biosafe-blue border-blue-100';
      default: return 'bg-biosafe-gray-light text-biosafe-muted';
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn font-space">
      {/* Header title */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-biosafe-text leading-tight">Training Modules</h1>
        <p className="text-xs md:text-sm text-biosafe-muted mt-0.5">
          Work through the lessons in each module. Achieve 80% or above in the quiz to mark a module completed.
        </p>
      </div>

      {/* Modules Selection Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {modData.map((mod, idx) => (
          <ModuleCard
            key={mod.id}
            module={mod}
            index={idx}
            isActive={idx === activeIdx}
            isCompleted={completedModules.includes(mod.id)}
            onClick={() => setActiveIdx(idx)}
          />
        ))}
      </div>

      {/* Active Module Panel containing lessons */}
      <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-biosafe-border pb-3 mb-4">
          <span className="text-xl">{activeModule.icon}</span>
          <h3 className="text-sm md:text-base font-bold text-biosafe-text">
            {activeModule.title}
          </h3>
        </div>

        {/* Lessons checklist list */}
        <div className="space-y-3">
          {activeModule.lessons.map((lesson, idx) => (
            <div 
              key={idx}
              className="p-3 border-l-4 border-l-biosafe-green bg-neutral-50/50 rounded-r-lg hover:bg-biosafe-green-light/20 transition-all duration-150 border border-t-neutral-100 border-r-neutral-100 border-b-neutral-100"
            >
              <h4 className="text-xs md:text-sm font-bold text-biosafe-text leading-snug">
                {lesson.h}
              </h4>
              <p className="text-[11px] md:text-xs text-biosafe-muted mt-0.5 leading-relaxed">
                {lesson.p}
              </p>
              
              {/* Tags */}
              <div className="flex gap-1.5 flex-wrap mt-2">
                {lesson.tags.map((t, tIdx) => (
                  <span 
                    key={tIdx} 
                    className={`text-[9px] font-bold px-2 py-0.5 border rounded-full ${getTagColor(tIdx)}`}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Action row */}
        <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-biosafe-border/60 mt-5">
          <button
            onClick={handleStartQuiz}
            className="px-4 py-2 bg-biosafe-green-dark text-white font-bold text-xs md:text-sm rounded-biosafe-sm hover:opacity-90 transition-all cursor-pointer shadow-sm"
          >
            📝 Start Module Quiz
          </button>
          
          <button
            onClick={handleStartSimulator}
            className="px-4 py-2 bg-white border border-biosafe-border text-biosafe-muted hover:bg-neutral-50 hover:text-biosafe-text font-bold text-xs md:text-sm rounded-biosafe-sm transition-all cursor-pointer"
          >
            🧠 Open AI Scenario Simulator
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrainingPage;
