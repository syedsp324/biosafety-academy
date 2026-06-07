import React from 'react';

const Leaderboard = ({ standings = [], currentUser }) => {
  return (
    <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5">
      <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-4">
        Cohort Leaderboard
      </h3>

      <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
        {standings.map((user, idx) => {
          const isMe = user.uid === currentUser?.uid || user.rollNumber === currentUser?.rollNumber;
          const rank = idx + 1;

          // Rank decorations
          let rankIcon = rank;
          let rankColor = 'text-biosafe-muted';
          
          if (rank === 1) {
            rankIcon = '🥇';
            rankColor = 'text-yellow-500 font-bold';
          } else if (rank === 2) {
            rankIcon = '🥈';
            rankColor = 'text-slate-400 font-bold';
          } else if (rank === 3) {
            rankIcon = '🥉';
            rankColor = 'text-amber-600 font-bold';
          }

          return (
            <div
              key={user.uid || idx}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs md:text-sm border transition-all ${
                isMe
                  ? 'bg-biosafe-green-light/60 border-biosafe-green/30 text-biosafe-green-dark font-semibold'
                  : 'bg-transparent border-transparent text-biosafe-text'
              }`}
            >
              {/* Rank */}
              <span className={`w-6 text-center ${rankColor}`}>{rankIcon}</span>
              
              {/* Name and Department */}
              <div className="flex-1 min-w-0">
                <p className="truncate font-medium">
                  {user.name} {isMe && <span className="text-[10px] bg-biosafe-green text-white px-1.5 py-0.2 rounded-md font-bold ml-1">You</span>}
                </p>
                <p className="text-[10px] text-biosafe-muted truncate">
                  {user.department} · {user.semester}
                </p>
              </div>

              {/* XP */}
              <span className={`font-mono font-semibold ${isMe ? 'text-biosafe-green-dark' : 'text-biosafe-muted'}`}>
                {user.xp} XP
              </span>
            </div>
          );
        })}

        {standings.length === 0 && (
          <p className="text-center text-xs text-biosafe-muted py-4">No users registered on the leaderboard.</p>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
