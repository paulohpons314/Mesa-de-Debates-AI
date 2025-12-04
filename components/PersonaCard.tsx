import React from 'react';
import { Persona } from '../types';

interface PersonaCardProps {
  persona: Persona;
  isSelected?: boolean;
  onSelect?: (persona: Persona) => void;
  compact?: boolean;
}

export const PersonaCard: React.FC<PersonaCardProps> = ({ 
  persona, 
  isSelected = false, 
  onSelect,
  compact = false
}) => {
  const colorMap: Record<string, string> = {
    rose: 'bg-rose-500/10 border-rose-500/50 text-rose-400',
    violet: 'bg-violet-500/10 border-violet-500/50 text-violet-400',
    cyan: 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400',
    emerald: 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400',
    slate: 'bg-slate-500/10 border-slate-500/50 text-slate-400',
    amber: 'bg-amber-500/10 border-amber-500/50 text-amber-400',
  };

  const activeStyle = isSelected ? 'ring-2 ring-indigo-500 bg-gray-800' : 'bg-gray-900/50 hover:bg-gray-800';
  const colorClass = colorMap[persona.color] || colorMap.slate;

  if (compact) {
    return (
      <div className={`relative flex items-center space-x-3 p-2 rounded-lg border border-gray-700/50 ${colorClass.replace('text-', 'border-l-4 border-l-')}`}>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs uppercase bg-gray-800 text-gray-200`}>
          {persona.name.substring(0, 2)}
        </div>
        <div>
          <h4 className="text-sm font-semibold text-gray-200">{persona.name}</h4>
          <p className="text-xs text-gray-400">{persona.role}</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      onClick={() => onSelect && onSelect(persona)}
      className={`
        cursor-pointer relative p-5 rounded-xl border border-gray-700 transition-all duration-200
        ${activeStyle}
      `}
    >
      <div className="flex justify-between items-start mb-3">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg uppercase bg-gray-800 text-gray-200 shadow-sm`}>
          {persona.name.substring(0, 2)}
        </div>
        <span className={`text-xs px-2 py-1 rounded-full font-medium border ${colorClass}`}>
          {persona.role}
        </span>
      </div>
      
      <h3 className="text-lg font-bold text-white mb-1">{persona.name}</h3>
      <p className="text-sm text-gray-400 mb-4 h-10 overflow-hidden">{persona.description}</p>
      
      <div className="flex flex-wrap gap-2">
        {persona.traits.map(trait => (
          <span key={trait} className="text-xs text-gray-500 bg-gray-950 px-2 py-0.5 rounded">
            #{trait}
          </span>
        ))}
      </div>

      {isSelected && (
        <div className="absolute top-3 right-3 text-indigo-500">
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        </div>
      )}
    </div>
  );
};
