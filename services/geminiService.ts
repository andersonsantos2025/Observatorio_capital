
import { GoogleGenAI, Content, Part } from "@google/genai";

export const DEFAULT_INSTRUCTION = `Atue como um consultor financeiro sênior. Eu fornecerei um relatório de análise de crédito gerado (em português).
Sua tarefa é:
1. Corrigir erros gramaticais ou frases confusas.
2. Melhorar o tom para ser mais profissional, encorajador e claro.
3. Manter todos os números específicos (faturamento, limites de crédito) e URLs exatamente como estão. Não invente novos números.
4. Garantir que a estrutura (Intro, Análise, Linhas, Garantias) flua logicamente.
5. Use APENAS as linhas de crédito fornecidas no contexto do relatório. Não invente novas linhas ou condições. Respeite sempre o porte da empresa indicado na análise.`;

export const refineTextWithGemini = async (text: string, instruction: string = DEFAULT_INSTRUCTION): Promise<string> => {
  if (!process.env.API_KEY) {
    console.warn("API Key not found. Returning original text.");
    return text;
  }

  try {
    // Initializing the GenAI client with named parameter and direct environment variable.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Using gemini-3-flash-preview for text refinement tasks.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
      ${instruction}
      
      Here is the text to refine:
      ---
      ${text}
      ---
      `,
    });

    // Access the text property directly from the response.
    return response.text || text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return text; 
  }
};

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export const sendChatMessage = async (
  history: ChatMessage[], 
  newMessage: string, 
  contextText: string,
  systemInstruction: string = DEFAULT_INSTRUCTION
): Promise<string> => {
  if (!process.env.API_KEY) {
    return "Erro: API Key não configurada. Verifique o ambiente.";
  }

  try {
    // Initializing the GenAI client with named parameter and direct environment variable.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Construct the full history for the API
    // We inject the report context into the system instruction
    const effectiveSystemInstruction = `
      ${systemInstruction}
      
      CONTEXTO DO RELATÓRIO ATUAL:
      """
      ${contextText}
      """
    `;

    const contents: Content[] = history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text } as Part]
    }));

    // Add the new message
    contents.push({
      role: 'user',
      parts: [{ text: newMessage } as Part]
    });

    // Using gemini-3-flash-preview for chat interactions.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: effectiveSystemInstruction
      },
      contents: contents
    });

    // Access the text property directly from the response.
    return response.text || "Sem resposta.";
  } catch (error) {
    console.error("Error in Chat:", error);
    return "Desculpe, ocorreu um erro ao processar sua mensagem. Tente novamente.";
  }
};

export const parseCreditLinesWithGemini = async (rawText: string): Promise<any[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key não configurada.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      config: {
        responseMimeType: 'application/json',
      },
      contents: `
      Você é um especialista financeiro. Receberá um texto descrevendo uma ou mais linhas de crédito/fomento.
      Sua tarefa é extrair as informações e categorizá-las seguindo estritamente o formato JSON abaixo.

      FORMATO DO ITEM NO ARRAY:
      {
        "title": "Nome da Linha",
        "description": "Descrição detalhada em Markdown, incluindo pontos principais e links se houver",
        "rateAnnualEstimate": 0.15, // Taxa anual estimada em formato decimal (ex: 15% = 0.15)
        "maxMonths": 48, // Prazo máximo em meses (inteiro)
        "gracePeriod": 6, // Carência em meses (inteiro)
        "applicableSizes": ["Micro Empresa", "EPP"], // Array de strings. Opções: "MEI", "Micro Empresa", "EPP", "Média Empresa", "Grande Empresa"
        "applicablePurposes": ["Capital de Giro"], // Array de strings. Opções: "Capital de Giro", "Compra de Máquinas e Equipamentos", "Máquinas 4.0", "Inovação", "Veículos", "Refinanciamento", "Obras Civis / Instalações", "Matérias-primas", "Exportação"
        "alwaysShow": false
      }

      REGRAS:
      1. Se o texto contiver múltiplas linhas, retorne um array com todas elas.
      2. Se não conseguir identificar um campo, use um valor padrão plausível baseado no contexto.
      3. applicableSizes DEVE usar apenas os valores EXATOS: "MEI", "Micro Empresa", "EPP", "Média Empresa", "Grande Empresa".
      4. applicablePurposes DEVE usar apenas os valores EXATOS: "Capital de Giro", "Compra de Máquinas e Equipamentos", "Máquinas 4.0", "Inovação", "Veículos", "Refinanciamento", "Obras Civis / Instalações", "Matérias-primas", "Exportação".
      5. Retorne APENAS o JSON.

      TEXTO PARA PROCESSAR:
      ---
      ${rawText}
      ---
      `,
    });

    const jsonStr = response.text || "[]";
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Error parsing credit lines:", error);
    throw error;
  }
};
