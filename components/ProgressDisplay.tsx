import React from 'react';

interface ProgressDisplayProps {
  completedChallenges: number;
  successRate: number;
  currentStreak: number;
  level: string;
}

export const ProgressDisplay: React.FC<ProgressDisplayProps> = React.memo(({
  completedChallenges,
  successRate,
  currentStreak,
  level,
}) => {
  return (
    <div className="p-4 bg-gradient-to-r from-cyan-50 to-blue-50 border-b border-slate-200">
      <h3 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
        <span>📊</span> Your Progress
      </h3>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white/70 rounded-lg p-3">
          <div className="text-2xl font-black text-cyan-600">{completedChallenges}</div>
          <div className="text-xs text-slate-600 font-semibold">Completed</div>
        </div>
        
        <div className="bg-white/70 rounded-lg p-3">
          <div className="text-2xl font-black text-green-600">{successRate}%</div>
          <div className="text-xs text-slate-600 font-semibold">Success Rate</div>
        </div>
        
        <div className="bg-white/70 rounded-lg p-3">
          <div className="text-2xl font-black text-orange-600">{currentStreak}</div>
          <div className="text-xs text-slate-600 font-semibold">Current Streak</div>
        </div>
        
        <div className="bg-white/70 rounded-lg p-3">
          <div className="text-lg font-black text-purple-600 truncate">{level}</div>
          <div className="text-xs text-slate-600 font-semibold">Level</div>
        </div>
      </div>
      
      {currentStreak >= 3 && (
        <div className="mt-3 p-2 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-lg border border-yellow-300">
          <p className="text-xs text-center font-bold text-orange-800">
            🔥 {currentStreak} challenge streak! Keep it up!
          </p>
        </div>
      )}
    </div>
  );
});
