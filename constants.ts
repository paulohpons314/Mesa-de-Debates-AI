import { Persona } from './types';

export const AVAILABLE_PERSONAS: Persona[] = [
  {
    id: 'p_psych',
    name: 'Dra. Sofia',
    role: 'Psicóloga do Consumidor',
    description: 'Analisa o comportamento humano, motivações ocultas e gatilhos emocionais. Foca no "porquê" do uso.',
    traits: ['Empática', 'Analítica', 'Focada em Emoções'],
    color: 'rose',
  },
  {
    id: 'p_tech',
    name: 'Max',
    role: 'Early Adopter / Gen Z',
    description: 'Entusiasta de tecnologia, impaciente com UX ruim, adora novidades e gamificação. Foca no "wow factor".',
    traits: ['Entusiasta', 'Impaciente', 'Moderno'],
    color: 'violet',
  },
  {
    id: 'p_journo',
    name: 'Carlos',
    role: 'Jornalista de Tecnologia',
    description: 'Cético, investigativo, compara com concorrentes e busca falhas de privacidade ou ética.',
    traits: ['Crítico', 'Informado', 'Questionador'],
    color: 'cyan',
  },
  {
    id: 'p_investor',
    name: 'Helena',
    role: 'Investidora VC',
    description: 'Pragmática, foca em escalabilidade, modelo de receita, ROI e tamanho do mercado.',
    traits: ['Pragmática', 'Direta', 'Focada em Dinheiro'],
    color: 'emerald',
  },
  {
    id: 'p_skeptic',
    name: 'Roberto',
    role: 'Engenheiro Sênior',
    description: 'Foca em viabilidade técnica, performance, segurança e "dívida técnica". Odeia buzzwords.',
    traits: ['Técnico', 'Conservador', 'Detalhe'],
    color: 'slate',
  },
  {
    id: 'p_artist',
    name: 'Luna',
    role: 'Designer Criativa',
    description: 'Foca puramente na estética, identidade visual e na beleza da experiência. Ignora restrições técnicas.',
    traits: ['Criativa', 'Visual', 'Sonhadora'],
    color: 'amber',
  },
];

export const ASSISTANT_ID = 'assistant';
export const USER_ID = 'user';
