import React from 'react';

const ModuleCard = ({ module, index, isActive, isCompleted, onClick }) => {
  const getTheme = () => {
    switch (index) {
      case 0: return { bg: 'bg-biosafe-green-light/60', text: 'text-biosafe-green-dark', fill: 'bg-biosafe-green' };
      case 1: return { bg: 'bg-biosafe-amber-light/60', text: 'text-biosafe-amber', fill: 'bg-biosafe-amber' };
      case 2: return { bg: 'bg-biosafe-blue-light/60', text: 'text-biosafe-blue', fill: 'bg-biosafe-blue' };
      case 3: return { bg: 'bg-biosafe-red-light/60', text: 'text-biosafe-red', fill: 'bg-biosafe-red' };
      default: return { bg: 'bg-biosafe-gray-light', text: 'text-biosafe-gray', fill: 'bg-biosafe-gray' };
    }
  };

  const theme = getTheme();

  // Progress metrics for visual display
  const progressPct = isCompleted ? 100 : (index === 1 ? 40 : index === 2 ? 10 : 0);

  return (
    <div
      onClick={onClick}
      className={`relative p-4 rounded-biosafe-lg border cursor-pointer hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 select-none bg-white ${
        isActive 
          ? 'border-biosafe-green border-2 bg-biosafe-green-light/20' 
          : 'border-biosafe-border'
      }`}
    >
      {/* Done Checkmark Badge */}
      {isCompleted && (
        <span className="absolute top-2.5 right-3 text-biosafe-green font-bold text-sm" title="Completed">
          ✓
        </span>
      )}

      {/* Module Icon */}
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg mb-3 ${theme.bg} ${theme.text}`}>
        {module.icon}
      </div>

      {/* Module Title */}
      <h3 className="text-xs font-bold text-biosafe-text leading-snug mb-1">
        {module.title.split(' — ')[0].substring(2)}
      </h3>
      
      {/* Metadata */}
      <p className="text-[10px] text-biosafe-muted">
        {module.lessons.length} lessons · {module.duration || '15 mins'}
      </p>

      {/* Progress Track */}
      <div className="w-full bg-neutral-100 h-1 rounded-full mt-3 overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-500 ${theme.fill}`} 
          style={{ width: `${progressPct}%` }}
        ></div>
      </div>
    </div>
  );
};

export default ModuleCard;
