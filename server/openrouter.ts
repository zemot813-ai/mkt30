// server/openrouter.ts
import { AI_MODEL, OPENROUTER_BASE_URL, getOpenRouterAPIKey } from './config';
import { appLog, appError } from './logger';
import { markOpenRouterKeyFailed } from './api-rotation';

interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenRouterResponse {
  choices: Array<{
    message: {
      content: string;
      role: string;
    };
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class OpenRouterService {
  private model: string;
  private baseUrl: string;

  constructor() {
    this.model = AI_MODEL;
    this.baseUrl = OPENROUTER_BASE_URL;
  }

  private getCurrentAPIKey(): string {
    const apiKey = getOpenRouterAPIKey();
    if (!apiKey) {
      throw new Error('Nenhuma chave OpenRouter disponível');
    }
    return apiKey;
  }

  async generateContent(prompt: string, systemPrompt?: string): Promise<string> {
    let currentApiKey: string | null = null;
    
    try {
      currentApiKey = this.getCurrentAPIKey();
      const messages: OpenRouterMessage[] = [];
      
      if (systemPrompt) {
        messages.push({
          role: 'system',
          content: systemPrompt
        });
      }
      
      messages.push({
        role: 'user',
        content: prompt
      });

      appLog('Enviando requisição para OpenRouter', 'OPENROUTER', {
        model: this.model,
        messagesCount: messages.length,
        keyPreview: currentApiKey.substring(0, 8) + '...'
      });

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentApiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:8000',
          'X-Title': 'MktSet28 - Marketing Automation'
        },
        body: JSON.stringify({
          model: this.model,
          messages: messages,
          temperature: 0.7,
          max_tokens: 2000,
          top_p: 1,
          frequency_penalty: 0,
          presence_penalty: 0
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        
        // Se erro de autenticação ou rate limit, marca a chave como falhada
        if (response.status === 401 || response.status === 429 || response.status === 403) {
          markOpenRouterKeyFailed(currentApiKey);
          appError(`Chave OpenRouter falhada (${response.status})`, new Error(errorText), 'OPENROUTER');
          
          // Tenta com uma nova chave
          return this.generateContent(prompt, systemPrompt);
        }
        
        throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
      }

      const data: OpenRouterResponse = await response.json();
      
      if (!data.choices || data.choices.length === 0) {
        throw new Error('Nenhuma resposta recebida da OpenRouter API');
      }

      const content = data.choices[0].message.content;
      
      appLog('Resposta recebida da OpenRouter', 'OPENROUTER', {
        model: this.model,
        tokensUsed: data.usage?.total_tokens || 0,
        responseLength: content.length,
        keyPreview: currentApiKey.substring(0, 8) + '...'
      });

      return content;

    } catch (error) {
      // Se houve erro e temos a chave atual, marca como falhada
      if (currentApiKey && error instanceof Error && 
          (error.message.includes('401') || error.message.includes('429') || error.message.includes('403'))) {
        markOpenRouterKeyFailed(currentApiKey);
      }
      
      appError('Erro ao gerar conteúdo com OpenRouter', error, 'OPENROUTER');
      throw error;
    }
  }

  async generateCopy(
    produto: string,
    fase: string,
    tom: string,
    publico: string,
    objetivo: string
  ): Promise<string> {
    const systemPrompt = `Você é um especialista em copywriting e marketing digital. 
    Crie copies persuasivas e eficazes baseadas nos parâmetros fornecidos.
    Sempre responda em português brasileiro.
    Seja criativo, persuasivo e focado na conversão.`;

    const prompt = `
    Crie uma copy para:
    - Produto/Serviço: ${produto}
    - Fase do lançamento: ${fase}
    - Tom de voz: ${tom}
    - Público-alvo: ${publico}
    - Objetivo: ${objetivo}

    A copy deve ser:
    - Persuasiva e envolvente
    - Adequada à fase do lançamento
    - Com o tom de voz especificado
    - Direcionada ao público-alvo
    - Focada no objetivo definido

    Formate a resposta de forma clara e pronta para uso.
    `;

    return this.generateContent(prompt, systemPrompt);
  }

  async generateChatResponse(message: string, context?: string): Promise<string> {
    const systemPrompt = `Você é um assistente especializado em marketing digital e automação. 
    Ajude o usuário com estratégias de marketing, criação de campanhas, automação de WhatsApp, 
    análise de métricas e otimização de conversões.
    Sempre responda em português brasileiro de forma clara e prática.`;

    const prompt = context 
      ? `Contexto: ${context}\n\nPergunta: ${message}`
      : message;

    return this.generateContent(prompt, systemPrompt);
  }
}

// Instância singleton
export const openRouterService = new OpenRouterService();