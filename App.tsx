
import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { AVAILABLE_PERSONAS, USER_ID, ASSISTANT_ID } from './constants';
import { Persona, Message, AppStage } from './types';
import { generatePersonaResponse, generateAssistantResponse } from './services/geminiService';
import { Button } from './components/Button';
import { PersonaCard } from './components/PersonaCard';
import { ChatMessage } from './components/ChatMessage';

const App: React.FC = () => {
  const [stage, setStage] = useState<AppStage>('setup');
  const [topic, setTopic] = useState('');
  const [selectedPersonas, setSelectedPersonas] = useState<Persona[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Directive state
  const [showDirectives, setShowDirectives] = useState(false);
  const [directiveText, setDirectiveText] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const togglePersonaSelection = (persona: Persona) => {
    if (selectedPersonas.find(p => p.id === persona.id)) {
      setSelectedPersonas(prev => prev.filter(p => p.id !== persona.id));
    } else {
      if (selectedPersonas.length < 3) {
        setSelectedPersonas(prev => [...prev, persona]);
      }
    }
  };

  const startDebate = () => {
    if (!topic.trim() || selectedPersonas.length !== 3) return;
    
    setStage('debate');
    // Initial system message
    setMessages([
      {
        id: 'init_1',
        senderId: ASSISTANT_ID,
        senderName: 'Assistente',
        content: `**Debate Iniciado**\n\nTópico: "${topic}"\n\nA mesa está composta por:\n${selectedPersonas.map(p => `- **${p.name}**: ${p.role}`).join('\n')}\n\nComo mediador, você pode começar apresentando o problema ou direcionando uma pergunta a um convidado específico.`,
        timestamp: Date.now(),
        type: 'assistant'
      }
    ]);
  };

  const addMessage = (msg: Message) => {
    setMessages(prev => [...prev, msg]);
  };

  const handleUserMessage = async (targetId: string | 'all' | 'assistant') => {
    if (!inputText.trim()) return;
    
    // Capture current directive for this turn
    const currentDirective = directiveText.trim();

    const userMsg: Message = {
      id: Date.now().toString(),
      senderId: USER_ID,
      senderName: 'Você',
      content: inputText,
      timestamp: Date.now(),
      type: 'user',
      metadata: currentDirective ? { directive: currentDirective } : undefined
    };

    addMessage(userMsg);
    setInputText('');
    setDirectiveText(''); // Reset directive after use
    if (showDirectives) setShowDirectives(false); // Collapse menu

    setIsProcessing(true);

    try {
      if (targetId === 'assistant') {
        const loadingId = Date.now() + 1;
        addMessage({
            id: loadingId.toString(),
            senderId: ASSISTANT_ID,
            senderName: 'Assistente',
            content: '',
            timestamp: Date.now(),
            isThinking: true,
            type: 'assistant',
            relatedToId: userMsg.id
        });

        const response = await generateAssistantResponse([...messages, userMsg], topic, userMsg.content, currentDirective);
        
        setMessages(prev => prev.map(m => m.id === loadingId.toString() ? {
            ...m, content: response, isThinking: false
        } : m));

      } else if (targetId === 'all') {
         // If addressing everyone, pick the first selected persona to start.
         const firstResponder = selectedPersonas[0];
         await triggerPersonaResponse(firstResponder, userMsg, currentDirective);

      } else {
        const targetPersona = selectedPersonas.find(p => p.id === targetId);
        if (targetPersona) {
            await triggerPersonaResponse(targetPersona, userMsg, currentDirective);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const triggerPersonaResponse = async (persona: Persona, triggerMsg: Message, directive?: string) => {
    const loadingId = Date.now() + Math.random();
    addMessage({
        id: loadingId.toString(),
        senderId: persona.id,
        senderName: persona.name,
        senderRole: persona.role,
        content: '',
        timestamp: Date.now(),
        isThinking: true,
        type: 'persona',
        metadata: directive ? { directive } : undefined,
        relatedToId: triggerMsg.id
    });

    const contextMessages = [...messages, triggerMsg];
    const response = await generatePersonaResponse(persona, contextMessages, topic, selectedPersonas, directive);

    setMessages(prev => prev.map(m => m.id === loadingId.toString() ? {
        ...m, content: response, isThinking: false
    } : m));
  };

  // When user clicks "Ask [Name]" on a previous message
  const handleRequestComment = async (targetPersonaId: string, referenceMessageId: string) => {
    if (isProcessing) return;
    setIsProcessing(true);

    const targetPersona = selectedPersonas.find(p => p.id === targetPersonaId);
    const refMessage = messages.find(m => m.id === referenceMessageId);

    if (!targetPersona || !refMessage) {
        setIsProcessing(false);
        return;
    }

    const promptMsg: Message = {
        id: Date.now().toString(),
        senderId: USER_ID,
        senderName: 'Mediador',
        content: `(Direcionando a ${targetPersona.name}) O que você acha do que foi dito acima?`,
        timestamp: Date.now(),
        type: 'user'
    };
    addMessage(promptMsg);

    await triggerPersonaResponse(targetPersona, promptMsg);
    setIsProcessing(false);
  };

  const handlePresetDirective = (preset: string) => {
    setDirectiveText(preset);
  };

  if (stage === 'setup') {
    return (
      <div className="min-h-screen bg-gray-950 text-gray-100 p-6 font-sans selection:bg-indigo-500/30">
        <div className="max-w-5xl mx-auto">
          <header className="mb-10 text-center">
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">
              Mesa de Debates AI
            </h1>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Simule um conselho de especialistas para validar suas ideias. Escolha 3 personas e defina o tópico.
            </p>
          </header>

          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 shadow-2xl mb-8">
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Tópico do Debate</label>
              <input 
                type="text" 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ex: App de namoro para donos de pets..."
                className="w-full bg-gray-950 border border-gray-700 rounded-xl px-4 py-4 text-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder-gray-600"
              />
            </div>

            <div className="mb-8">
              <div className="flex justify-between items-end mb-4">
                 <label className="block text-sm font-medium text-gray-400 uppercase tracking-wider">
                   Selecione a Banca ({selectedPersonas.length}/3)
                 </label>
                 {selectedPersonas.length === 3 && <span className="text-emerald-400 text-sm font-bold">Banca completa!</span>}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {AVAILABLE_PERSONAS.map(persona => (
                  <PersonaCard 
                    key={persona.id} 
                    persona={persona} 
                    isSelected={!!selectedPersonas.find(p => p.id === persona.id)}
                    onSelect={togglePersonaSelection}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <Button 
                size="lg" 
                onClick={startDebate}
                disabled={!topic.trim() || selectedPersonas.length !== 3}
              >
                Iniciar Debate
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-950 text-gray-100 flex flex-col overflow-hidden font-sans">
      {/* Header */}
      <header className="h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6 shrink-0 z-10">
        <div className="flex items-center gap-4">
            <h2 className="font-bold text-lg text-white truncate max-w-md">{topic}</h2>
            <span className="bg-gray-800 text-xs px-2 py-1 rounded text-gray-400 border border-gray-700">Em andamento</span>
        </div>
        <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 mr-2">Mesa:</span>
            {selectedPersonas.map(p => (
                <div key={p.id} className="relative group cursor-help">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-gray-800 border border-gray-700`}>
                       {p.name.substring(0,2)}
                    </div>
                    {/* Tooltip */}
                    <div className="absolute top-full right-0 mt-2 w-48 p-2 bg-gray-800 border border-gray-700 rounded shadow-xl text-xs z-50 hidden group-hover:block">
                        <p className="font-bold text-white">{p.name}</p>
                        <p className="text-gray-400">{p.role}</p>
                    </div>
                </div>
            ))}
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Chat Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth" id="chat-container">
            <div className="max-w-4xl mx-auto flex flex-col justify-end min-h-full pb-4">
                {messages.map((msg) => (
                    <ChatMessage 
                        key={msg.id} 
                        message={msg} 
                        persona={selectedPersonas.find(p => p.id === msg.senderId)}
                        availablePersonas={selectedPersonas}
                        onRequestComment={handleRequestComment}
                    />
                ))}
                <div ref={messagesEndRef} />
            </div>
        </main>
      </div>

      {/* Input Area */}
      <div className="bg-gray-900 border-t border-gray-800 p-4 shrink-0 z-20">
        <div className="max-w-4xl mx-auto">
            <div className="flex flex-col gap-3">
                <div className="relative">
                  <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyDown={(e) => {
                          if(e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                          }
                      }}
                      placeholder="Digite sua pergunta ou argumento para a mesa..."
                      className="w-full bg-gray-950 border border-gray-700 rounded-xl px-4 py-3 pr-12 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none h-20"
                      disabled={isProcessing}
                  />
                  {/* Toggle Directives Button */}
                  <button 
                    onClick={() => setShowDirectives(!showDirectives)}
                    className={`absolute right-3 top-3 p-1.5 rounded-lg transition-colors ${showDirectives || directiveText ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
                    title="Definir tom ou foco da resposta"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                    </svg>
                  </button>
                </div>

                {/* Directive / Tone Panel */}
                {(showDirectives || directiveText) && (
                  <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center gap-2 mb-2">
                       <span className="text-xs font-bold text-indigo-400 uppercase">Tom / Foco da Resposta</span>
                       <span className="text-xs text-gray-500">(Opcional)</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-2">
                       {['Crítico', 'Conciso', 'Criativo', 'Técnico', 'Resumido'].map(preset => (
                         <button
                           key={preset}
                           onClick={() => handlePresetDirective(preset)}
                           className={`text-xs px-2 py-1 rounded border transition-colors ${directiveText === preset ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-gray-800 border-gray-600 text-gray-300 hover:bg-gray-700'}`}
                         >
                           {preset}
                         </button>
                       ))}
                    </div>
                    <input 
                      type="text" 
                      value={directiveText}
                      onChange={(e) => setDirectiveText(e.target.value)}
                      placeholder="Ex: Fale como se estivesse com pressa, foque nos custos..."
                      className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none text-gray-200"
                    />
                  </div>
                )}
                
                <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Enviar para:</span>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                        {/* Assistant Button */}
                        <button
                            onClick={() => handleUserMessage('assistant')}
                            disabled={!inputText.trim() || isProcessing}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                            Assistente
                        </button>

                        <div className="w-px h-8 bg-gray-700 mx-1"></div>

                        {selectedPersonas.map(p => (
                            <button
                                key={p.id}
                                onClick={() => handleUserMessage(p.id)}
                                disabled={!inputText.trim() || isProcessing}
                                className={`
                                    flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap
                                    bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200
                                `}
                            >
                                <span className={`w-2 h-2 rounded-full bg-${p.color}-500`}></span>
                                {p.name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default App;
