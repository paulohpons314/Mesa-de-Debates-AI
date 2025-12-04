
import { GoogleGenAI } from "@google/genai";
import { Message, Persona } from "../types";
import { USER_ID, ASSISTANT_ID } from "../constants";

const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const formatHistory = (messages: Message[]): string => {
  return messages.map(m => {
    const meta = m.metadata?.directive ? ` [Diretiva: ${m.metadata.directive}]` : '';
    return `[${m.senderName} (${m.senderRole || 'Mediador'})]${meta}: ${m.content}`;
  }).join('\n');
};

/**
 * Generates a response from a specific Persona based on the debate context.
 */
export const generatePersonaResponse = async (
  targetPersona: Persona,
  messages: Message[],
  topic: string,
  allPersonas: Persona[],
  directive?: string
): Promise<string> => {
  const client = getClient();
  const history = formatHistory(messages);
  
  const otherPersonasNames = allPersonas
    .filter(p => p.id !== targetPersona.id)
    .map(p => `${p.name} (${p.role})`)
    .join(', ');

  let directiveInstruction = "";
  if (directive && directive.trim()) {
    directiveInstruction = `
    INSTRUÇÃO DE TOM/FOCO ESPECIAL PARA ESTA RESPOSTA:
    O Mediador solicitou especificamente: "${directive}".
    Adapte sua resposta para atender a este foco/tom, mas MANTENHA-SE no personagem.
    `;
  }

  const prompt = `
    CONTEXTO DO DEBATE:
    Tópico: "${topic}"
    
    PARTICIPANTES:
    1. Mediador (Usuário)
    2. ${targetPersona.name} (VOCÊ) - ${targetPersona.role}
    3. Outros participantes: ${otherPersonasNames}

    SUA PERSONA:
    Nome: ${targetPersona.name}
    Papel: ${targetPersona.role}
    Descrição: ${targetPersona.description}
    Traços de personalidade: ${targetPersona.traits.join(', ')}.
    
    INSTRUÇÕES:
    - Você está participando de uma mesa redonda.
    - Responda à última mensagem ou pergunta do Mediador.
    - Mantenha-se ESTRITAMENTE no personagem. Use o tom de voz, vocabulário e perspectiva da sua persona.
    - Se for uma resposta a outro participante, você pode concordar, discordar ou adicionar pontos, mas sempre sob a ótica do seu papel.
    - Seja conciso e natural (máximo de 3 parágrafos curtos).
    - Não use marcadores (bullet points) excessivos, fale como alguém conversando.
    - Responda em Português.

    ${directiveInstruction}

    HISTÓRICO DA CONVERSA:
    ${history}
    
    SUA RESPOSTA COMO ${targetPersona.name}:
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Desculpe, perdi o fio da meada.";
  } catch (error) {
    console.error("Erro ao gerar resposta da persona:", error);
    return "Estou tendo dificuldades para formular minha opinião agora.";
  }
};

/**
 * Generates response/action from the Assistant.
 */
export const generateAssistantResponse = async (
  messages: Message[],
  topic: string,
  instruction: string,
  directive?: string
): Promise<string> => {
  const client = getClient();
  const history = formatHistory(messages);

  let directiveInstruction = "";
  if (directive && directive.trim()) {
    directiveInstruction = `Nota: O usuário pediu especificamente para focar em: "${directive}".`;
  }

  const prompt = `
    Você é o Assistente Executivo e Secretário do debate.
    Tópico do Debate: "${topic}"
    
    O Mediador solicitou: "${instruction}"
    ${directiveInstruction}

    Histórico do Debate até agora:
    ${history}

    INSTRUÇÕES:
    - Atue como um assistente eficiente e neutro.
    - Se foi pedido um resumo, resuma os pontos chaves de cada persona.
    - Se foi pedido uma pesquisa (simulada), apresente fatos relevantes ao tópico.
    - Se foi pedido para anotar, confirme o registro dos pontos.
    - Seja breve e organizado. Use formatação Markdown.
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Não consegui processar sua solicitação.";
  } catch (error) {
    console.error("Erro no assistente:", error);
    return "Erro ao processar solicitação do assistente.";
  }
};
