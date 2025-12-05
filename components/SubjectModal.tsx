import React from 'react';
import { Subject, LevelType } from '../types';
import { LoadingSkeleton } from './LoadingSkeleton';

interface SubjectModalProps {
  isOpen: boolean;
  level: LevelType;
  availableSubjects: Subject[];
  isLoadingSubjects: boolean;
  customSubjectInput: string;
  customSubjectError: string;
  onSubjectSelect: (subject: Subject) => void;
  onCustomSubjectChange: (value: string) => void;
  onCustomSubjectSubmit: () => void;
}

export const SubjectModal: React.FC<SubjectModalProps> = React.memo(({
  isOpen,
  level,
  availableSubjects,
  isLoadingSubjects,
  customSubjectInput,
  customSubjectError,
  onSubjectSelect,
  onCustomSubjectChange,
  onCustomSubjectSubmit,
}) => {
  if (!isOpen || !level) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-6 animate-fadeIn">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[85vh] overflow-y-auto relative shadow-2xl animate-slideUp">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-8 py-4">
          <h2 className="text-2xl font-black text-slate-800">
            Choose Your Learning Subject
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Select a subject theme for your programming challenges
          </p>
        </div>
        
        <div className="p-8">
          {isLoadingSubjects ? (
            <div className="space-y-6">
              <div className="flex items-center justify-center py-6">
                <div className="text-center">
                  <div className="text-6xl mb-4 animate-spin">⚙️</div>
                  <p className="text-slate-600 font-semibold">Generating subjects with AI...</p>
                  <p className="text-slate-500 text-sm mt-2">This may take 10-15 seconds</p>
                </div>
              </div>
              <LoadingSkeleton type="subject" count={6} />
            </div>
          ) : (
            <>
              {/* AI-Generated Subjects */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {availableSubjects.map((subject) => (
                  <button
                    key={subject.id}
                    onClick={() => onSubjectSelect(subject)}
                    className="group relative bg-gradient-to-br from-white to-slate-50 hover:from-purple-50 hover:to-blue-50 transition-all duration-300 rounded-xl p-6 text-left border-2 border-slate-200 hover:border-purple-400 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="text-4xl mb-3">{subject.icon}</div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{subject.name}</h3>
                    <p className="text-sm text-slate-600 mb-3">{subject.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {subject.keywords.slice(0, 3).map((keyword, idx) => (
                        <span key={idx} className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded-full">
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>

              {/* Custom Subject Input */}
              <div className="border-t border-slate-200 pt-6">
                <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <span>✨</span> Or Create Your Own Subject
                </h3>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={customSubjectInput}
                    onChange={(e) => onCustomSubjectChange(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && onCustomSubjectSubmit()}
                    placeholder="e.g., Space Exploration, Cooking Recipes, Music Production..."
                    className="flex-1 px-4 py-3 border-2 border-slate-300 rounded-lg focus:border-purple-500 focus:outline-none text-sm"
                    disabled={isLoadingSubjects}
                  />
                  <button
                    onClick={onCustomSubjectSubmit}
                    disabled={isLoadingSubjects || !customSubjectInput.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Create
                  </button>
                </div>
                {customSubjectError && (
                  <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-700 whitespace-pre-line">{customSubjectError}</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
});
