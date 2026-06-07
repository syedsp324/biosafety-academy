import React from 'react';

const ProgressCard = ({ user, quizAttemptsCount, avgQuizScore, scenariosCompleted }) => {
  // We compute progress based on the user's XP (e.g. up to 300 XP for 100% progress)
  const xp = user.xp || 0;
  const progressPct = Math.min(100, Math.round((xp / 300) * 100));

  return (
    <div className="relative overflow-hidden bg-biosafe-green-darkest rounded-biosafe-lg p-6 md:p-8 text-white shadow-md mb-6">
      {/* Decorative vector background circles */}
      <div className="absolute right-[-30px] top-[-30px] w-[180px] h-[180px] rounded-full bg-biosafe-green/20 pointer-events-none"></div>
      <div className="absolute right-[80px] bottom-[-40px] w-[110px] h-[110px] rounded-full bg-biosafe-green/12 pointer-events-none"></div>

      <div className="relative z-10">
        <span className="inline-flex items-center gap-1 bg-biosafe-green/30 border border-biosafe-green/50 text-[#9FE1CB] text-[10px] md:text-xs font-semibold px-2.5 py-0.5 rounded-full mb-3">
          🎯 Active learning path
        </span>
        
        <h2 className="text-xl md:text-2xl font-bold font-space leading-tight mb-2">
          Biosafety Training Programme
        </h2>
        
        <p className="text-[#9FE1CB] text-xs md:text-sm max-w-lg leading-relaxed mb-6">
          Complete all 4 modules, take the training assessments, and face the AI emergency simulator scenarios to qualify for your certification.
        </p>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex justify-between items-center text-[#9FE1CB] text-xs font-semibold mb-1.5">
            <span>Overall pathway progress</span>
            <span>{progressPct}%</span>
          </div>
          <div className="w-full bg-white/12 h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-biosafe-green h-full rounded-full transition-all duration-700 ease-out" 
              style={{ width: `${progressPct}%` }}
            ></div>
          </div>
        </div>

        {/* Pathway Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-white/10">
          <div>
            <div className="text-xl md:text-2xl font-bold font-space text-white">
              {xp}
            </div>
            <div className="text-[10px] md:text-xs text-[#9FE1CB] mt-0.5">
              XP earned
            </div>
          </div>
          <div>
            <div className="text-xl md:text-2xl font-bold font-space text-white">
              {user.streak || 1} 🔥
            </div>
            <div className="text-[10px] md:text-xs text-[#9FE1CB] mt-0.5">
              day streak
            </div>
          </div>
          <div>
            <div className="text-xl md:text-2xl font-bold font-space text-white">
              {scenariosCompleted || 0}
            </div>
            <div className="text-[10px] md:text-xs text-[#9FE1CB] mt-0.5">
              AI scenarios completed
            </div>
          </div>
          <div>
            <div className="text-xl md:text-2xl font-bold font-space text-white">
              {avgQuizScore ? `${avgQuizScore}%` : '—'}
            </div>
            <div className="text-[10px] md:text-xs text-[#9FE1CB] mt-0.5">
              avg quiz score
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressCard;
