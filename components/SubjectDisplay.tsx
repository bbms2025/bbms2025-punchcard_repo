import React from 'react';
import { Subject } from '../types';

interface SubjectDisplayProps {
  subject: Subject;
  onChangeSubject: () => void;
}

export const SubjectDisplay: React.FC<SubjectDisplayProps> = React.memo(({ subject, onChangeSubject }) => {
  return (
    <div className="h-full flex flex-col">
      {/* Subject Info */}
      <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-b border-slate-200 flex-shrink-0">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{subject.icon}</span>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">{subject.name}</h3>
              <p className="text-xs text-slate-600">{subject.description}</p>
            </div>
          </div>
          <button
            onClick={onChangeSubject}
            className="text-xs px-3 py-1 bg-white hover:bg-purple-100 text-purple-700 font-semibold rounded-full border border-purple-200 transition-colors"
            title="Change Subject"
          >
            Change
          </button>
        </div>
        <div className="flex flex-wrap gap-1 mt-2">
          {subject.keywords.slice(0, 4).map((keyword, idx) => (
            <span key={idx} className="text-xs px-2 py-0.5 bg-white/70 text-slate-700 rounded-full">
              {keyword}
            </span>
          ))}
        </div>
      </div>

      {/* AI Usage Info */}
      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        <div className="bg-gradient-to-br from-cyan-50 to-blue-50 border border-cyan-200 rounded-lg p-3">
          <h4 className="font-bold text-slate-800 text-xs mb-2 flex items-center gap-1">
            <span>🤖</span> AI-Powered Features
          </h4>
          <ul className="text-xs text-slate-700 space-y-1.5">
            <li className="flex items-start gap-2">
              <span className="text-cyan-600 flex-shrink-0">•</span>
              <span><span className="font-semibold">Dynamic Challenges:</span> Gemini generates unique programming challenges</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-600 flex-shrink-0">•</span>
              <span><span className="font-semibold">Smart Cards:</span> Subject-specific card libraries created by AI</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-600 flex-shrink-0">•</span>
              <span><span className="font-semibold">Code Compilation:</span> Cards convert to real Python code</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-600 flex-shrink-0">•</span>
              <span><span className="font-semibold">Intelligent Feedback:</span> AI analyzes your solutions</span>
            </li>
          </ul>
        </div>

        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-3">
          <h4 className="font-bold text-slate-800 text-xs mb-2 flex items-center gap-1">
            <span>⚡</span> API Usage Notice
          </h4>
          <p className="text-xs text-slate-700 leading-relaxed mb-2">
            This app uses <span className="font-semibold">free-tier Gemini API</span> for AI generation. 
            Each action may take 10-15 seconds.
          </p>
          <div className="bg-white/70 rounded p-2 text-[10px] text-slate-600 space-y-1">
            <div className="flex justify-between">
              <span>Subject Generation:</span>
              <span className="font-semibold">~1.2s</span>
            </div>
            <div className="flex justify-between">
              <span>Challenge Creation:</span>
              <span className="font-semibold">~1.5s</span>
            </div>
            <div className="flex justify-between">
              <span>Card Library:</span>
              <span className="font-semibold">~0.8s</span>
            </div>
            <div className="flex justify-between">
              <span>Code Execution:</span>
              <span className="font-semibold">~0.3s</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-3">
          <h4 className="font-bold text-slate-800 text-xs mb-2 flex items-center gap-1">
            <span>🎃</span> Resurrection Tech
          </h4>
          <p className="text-xs text-slate-700 leading-relaxed">
            <span className="font-semibold">Punch Cards (1950s-1980s):</span> Physical cards with holes representing code. 
            One card = one line. Drop your deck? Disaster! 
            <span className="block mt-2 text-cyan-700 font-semibold">
              Now resurrected with modern AI! 🚀
            </span>
          </p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3">
          <h4 className="font-bold text-slate-800 text-xs mb-2 flex items-center gap-1">
            <span>💡</span> Quick Tips
          </h4>
          <ul className="text-xs text-slate-700 space-y-1.5">
            <li className="flex items-start gap-2">
              <span className="text-green-600 flex-shrink-0">1.</span>
              <span>Drag cards from the Cards panel to build your program</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 flex-shrink-0">2.</span>
              <span>Arrange cards in the correct sequence</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 flex-shrink-0">3.</span>
              <span>Click "RUN PROGRAM" to execute</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 flex-shrink-0">4.</span>
              <span>Review AI feedback and iterate</span>
            </li>
          </ul>
        </div>

        <div className="bg-slate-100 border border-slate-200 rounded-lg p-3">
          <h4 className="font-bold text-slate-800 text-xs mb-2 flex items-center gap-1">
            <span>🏗️</span> Built With Kiro
          </h4>
          <p className="text-xs text-slate-700 leading-relaxed">
            This project showcases <span className="font-semibold">Kiro IDE</span> features:
          </p>
          <ul className="text-[10px] text-slate-600 mt-2 space-y-1">
            <li>✓ Spec-driven development</li>
            <li>✓ AI steering documents</li>
            <li>✓ Agent hooks automation</li>
            <li>✓ MCP code execution</li>
          </ul>
        </div>
      </div>
    </div>
  );
});
