import React from 'react';
import { Challenge } from '../types';

interface ChallengePanelProps {
  challenge: Challenge;
  isCompleted?: boolean;
}

export const ChallengePanel: React.FC<ChallengePanelProps> = React.memo(({ challenge, isCompleted }) => {
  return (
    <div className={`p-4 border-b transition-colors ${
      isCompleted 
        ? 'bg-green-50 border-green-200' 
        : 'bg-yellow-50 border-yellow-200'
    }`}>
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <span>{isCompleted ? '✅' : '🎯'}</span> 
          {isCompleted ? 'Challenge Completed!' : 'Current Challenge'}
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2 py-0.5 bg-white rounded-full text-slate-600 font-semibold">
            Difficulty: {challenge.difficulty}/10
          </span>
          <span className="text-xs px-2 py-0.5 bg-white rounded-full text-slate-600 font-semibold capitalize">
            {challenge.category.replace('-', ' ')}
          </span>
        </div>
      </div>
      
      <p className="text-xs font-semibold text-slate-700 mb-2">{challenge.title}</p>
      <p className="text-xs text-slate-600 mb-2">{challenge.description}</p>
      
      <div className="text-xs text-slate-700">
        <p className="font-semibold mb-1">Objectives:</p>
        <ul className="list-disc list-inside space-y-1">
          {challenge.objectives.map((obj, idx) => (
            <li key={idx} className="text-xs">{obj}</li>
          ))}
        </ul>
      </div>
      
      {challenge.expectedOutput && (
        <div className="mt-2 p-2 bg-white/70 rounded text-xs">
          <p className="font-semibold text-slate-700 mb-1">Expected Output:</p>
          <code className="text-slate-600 font-mono">{challenge.expectedOutput}</code>
        </div>
      )}
    </div>
  );
});
