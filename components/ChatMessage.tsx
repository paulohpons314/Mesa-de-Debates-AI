
import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Message, Persona } from '../types';
import { USER_ID, ASSISTANT_ID } from '../constants';

interface ChatMessageProps {
  message: Message;
  persona?: Persona; // Passed if message is from a persona
  onRequestComment?: (targetId: string, messageId: string) => void;
  availablePersonas: Persona[];
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ 
  message, 
  persona, 
  onRequestComment, 
  availablePersonas 
}) => {
  const isUser = message.senderId === USER_ID;
  const isAssistant = message.senderId === ASSISTANT_ID;

  const getBubbleStyle = () => {
    if (isUser) return 'bg-indigo-600/20 border-indigo-500/30 text-indigo-100 ml-auto border';
    if (isAssistant) return 'bg-gray-800 border-gray-700 text-gray-300 border font-mono text-sm';
    
    // Persona styling based on their color
    const color = persona?.color || 'slate';
    const styles: Record<string, string> = {
      rose: 'bg-rose-900/20 border-rose-500/30 text-rose-100',
      violet: 'bg-violet-900/20 border-violet-500/30 text-violet-100',
      cyan: 'bg-cyan-900/20 border-cyan-500/30 text-cyan-100',
      emerald: 'bg-emerald-900/20 border-emerald-500/30 text-emerald-100',
      slate: 'bg-slate-900/20 border-slate-500/30 text-slate-100',
      amber: 'bg-amber-900/20 border-amber-500/30 text-amber-100',
    };
    return `${styles[color]} border`;
  };

  return (
    <div className={`flex flex-col max-w-[85%] mb-6 ${isUser ? 'self-end items-end' : 'self-start items-start'}`}>
      <div className="flex items-center gap-2 mb-1 px-1">
        {!isUser && !isAssistant && persona && (
          <span className={`text-xs font-bold uppercase tracking-wider opacity-80`} style={{ color: `var(--color-${persona.color}-400)` }}>
            {persona.name}
          </span>
        )}
        {isAssistant && (
           <span className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1">
             <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
             Assistente
           </span>
        )}
        {isUser && <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Você (Mediador)</span>}
        <span className="text-xs text-gray-600">{new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
      </div>

      <div className={`relative px-5 py-3 rounded-2xl ${getBubbleStyle()} ${message.isThinking ? 'animate-pulse' : ''}`}>
        {/* Directive/Tone Indicator */}
        {message.metadata?.directive && (
          <div className="mb-2 pb-2 border-b border-white/10 flex items-center gap-1.5 text-xs font-medium opacity-80">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span>Foco: {message.metadata.directive}</span>
          </div>
        )}

        {message.isThinking ? (
            <div className="flex space-x-1 h-6 items-center">
              <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-current rounded-full animate-bounce delay-100"></div>
              <div className="w-2 h-2 bg-current rounded-full animate-bounce delay-200"></div>
            </div>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none leading-relaxed">
             <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        )}
      </div>

      {/* Action buttons for Persona messages */}
      {!isUser && !isAssistant && !message.isThinking && onRequestComment && (
        <div className="mt-2 flex gap-2 opacity-0 hover:opacity-100 transition-opacity duration-200">
           <span className="text-xs text-gray-500 py-1">Pedir reação de:</span>
           {availablePersonas.filter(p => p.id !== message.senderId).map(p => (
             <button
                key={p.id}
                onClick={() => onRequestComment(p.id, message.id)}
                className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-2 py-1 rounded border border-gray-700 transition-colors"
             >
               {p.name}
             </button>
           ))}
        </div>
      )}
    </div>
  );
};
