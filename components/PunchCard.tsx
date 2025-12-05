import React from 'react';
import { CardData, CardCategory } from '../types';

interface PunchCardProps {
  data: CardData;
  index?: number;
  onDragStart: (e: React.DragEvent, card: CardData) => void;
  onRemove?: () => void;
  inDeck?: boolean;
  isHighlighted?: boolean;
}

const getCategoryColor = (cat: CardCategory) => {
  switch (cat) {
    case CardCategory.INPUT: return 'border-l-emerald-500 bg-emerald-50';
    case CardCategory.PROCESS: return 'border-l-blue-500 bg-blue-50';
    case CardCategory.OUTPUT: return 'border-l-orange-500 bg-orange-50';
    case CardCategory.CONTROL: return 'border-l-purple-500 bg-purple-50';
    case CardCategory.DATA: return 'border-l-cyan-600 bg-cyan-50';
    case CardCategory.AI: return 'border-l-rose-500 bg-rose-50';
    default: return 'border-l-slate-500 bg-slate-50';
  }
};

export const PunchCard: React.FC<PunchCardProps> = React.memo(({ data, index, onDragStart, onRemove, inDeck, isHighlighted }) => {
  // Generate a deterministic but random-looking pattern for holes based on card complexity
  const holes = Array.from({ length: 8 }).map((_, i) => i < (data.complexity * 1.5));

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, data)}
      className={`
        relative select-none cursor-grab active:cursor-grabbing
        w-full h-32 rounded-lg rounded-tr-[2.5rem]
        border-l-[6px] shadow-sm hover:shadow-md transition-all
        flex flex-col justify-between p-3
        ${getCategoryColor(data.type)}
        ${inDeck ? 'mb-2 transform hover:-translate-y-1' : 'hover:scale-[1.02]'}
        ${isHighlighted ? 'ring-4 ring-yellow-400 ring-opacity-75 animate-pulse shadow-xl shadow-yellow-400/50' : ''}
      `}
    >
      {/* Hint Badge */}
      {isHighlighted && !inDeck && (
        <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full shadow-lg flex items-center gap-1 z-10">
          <span>💡</span> Hint
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
            <span className="text-2xl">{data.icon}</span>
            <div>
                <h3 className="font-bold text-slate-800 text-sm leading-tight">{data.title}</h3>
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">{data.type}</span>
            </div>
        </div>
        {inDeck && onRemove && (
            <button 
                onClick={(e) => { e.stopPropagation(); onRemove(); }}
                className="text-red-400 hover:text-red-600 font-bold px-2"
            >
                ✕
            </button>
        )}
      </div>

      {/* Description */}
      <p className="text-xs text-slate-600 leading-snug mt-1 font-mono">
        {data.description}
      </p>

      {/* Hole Visualization (The "Punch" part) */}
      <div className="flex gap-1 mt-auto pt-2 border-t border-slate-200/50 justify-end opacity-40">
        {holes.map((isHole, idx) => (
            <div 
                key={idx}
                className={`
                    w-2 h-3 rounded-sm
                    ${isHole ? 'bg-slate-800' : 'border border-slate-300'}
                `}
            />
        ))}
      </div>
      
      {/* Deck Index Number */}
      {inDeck && index !== undefined && (
          <div className="absolute -left-3 top-1/2 -translate-y-1/2 bg-slate-800 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-lg z-10">
              {index + 1}
          </div>
      )}
    </div>
  );
});