// server/routes/ai.ts
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { openRouterService } from '../openrouter';
import { appLog, appError } from '../logger';

const app = new Hono();

// Schema para geração de copy
const generateCopySchema = z.object({
  purpose: z.string(),
  details: z.string(),
  product: z.string().optional(),
  audience: z.string().optional(),
  tone: z.string().optional(),
  platform: z.string().optional(),
});

// Schema para ideias de conteúdo
const generateIdeasSchema = z.object({
  product: z.string(),
  audience: z.string(),
  objective: z.string(),
});

// Rota para gerar copy
app.post('/generate-copy', zValidator('json', generateCopySchema), async (c) => {
  try {
    const { purpose, details, product, audience, tone, platform } = c.req.valid('json');
    
    appLog('Gerando copy com OpenRouter', 'ai-copy', { purpose, details });

    // Construir prompt baseado nos parâmetros
    let prompt = `Gere uma copy ${purpose} com os seguintes detalhes: ${details}`;
    
    if (product) prompt += `\nProduto: ${product}`;
    if (audience) prompt += `\nPúblico-alvo: ${audience}`;
    if (tone) prompt += `\nTom: ${tone}`;
    if (platform) prompt += `\nPlataforma: ${platform}`;
    
    prompt += `\n\nRetorne a resposta em formato JSON com a seguinte estrutura:
{
  "title": "título da copy",
  "content": "conteúdo principal da copy",
  "cta": "call-to-action",
  "hashtags": ["#hashtag1", "#hashtag2"],
  "description": "descrição breve da copy"
}`;

    const response = await openRouterService.generateText(prompt);
    
    // Tentar parsear como JSON
    let generatedData;
    try {
      generatedData = JSON.parse(response);
    } catch (parseError) {
      // Se não conseguir parsear, criar estrutura padrão
      generatedData = {
        title: "Copy Gerada",
        content: response,
        cta: "Saiba mais",
        hashtags: [],
        description: "Copy gerada pela IA"
      };
    }

    appLog('Copy gerada com sucesso', 'ai-copy', { title: generatedData.title });
    
    return c.json([generatedData]);
  } catch (error) {
    appError('Erro ao gerar copy', error, 'ai-copy');
    return c.json({ error: 'Erro interno do servidor' }, 500);
  }
});

// Rota para gerar ideias de conteúdo
app.post('/generate-ideas', zValidator('json', generateIdeasSchema), async (c) => {
  try {
    const { product, audience, objective } = c.req.valid('json');
    
    appLog('Gerando ideias de conteúdo', 'ai-ideas', { product, audience, objective });

    const prompt = `Dado o produto "${product}" e o público-alvo "${audience}", gere uma lista de 5 ideias concisas para posts de blog ou redes sociais que seriam relevantes e engajadoras para este público, focando no objetivo de "${objective}".

Retorne as ideias como um array de strings em formato JSON:
{
  "contentIdeas": [
    "Ideia 1",
    "Ideia 2",
    "Ideia 3",
    "Ideia 4",
    "Ideia 5"
  ]
}`;

    const response = await openRouterService.generateText(prompt);
    
    // Tentar parsear como JSON
    let parsedResult;
    try {
      parsedResult = JSON.parse(response);
    } catch (parseError) {
      // Se não conseguir parsear, dividir por linhas
      const lines = response.split('\n').filter(line => line.trim().length > 0);
      parsedResult = {
        contentIdeas: lines.slice(0, 5)
      };
    }

    const ideas = parsedResult.contentIdeas || [];
    
    appLog('Ideias geradas com sucesso', 'ai-ideas', { count: ideas.length });
    
    return c.json(ideas);
  } catch (error) {
    appError('Erro ao gerar ideias', error, 'ai-ideas');
    return c.json({ error: 'Erro interno do servidor' }, 500);
  }
});

// Rota para chat/conversa geral
app.post('/chat', zValidator('json', z.object({
  message: z.string(),
  context: z.string().optional(),
})), async (c) => {
  try {
    const { message, context } = c.req.valid('json');
    
    appLog('Processando chat', 'ai-chat', { message: message.substring(0, 100) });

    let prompt = message;
    if (context) {
      prompt = `Contexto: ${context}\n\nPergunta: ${message}`;
    }

    const response = await openRouterService.generateText(prompt);
    
    appLog('Resposta do chat gerada', 'ai-chat');
    
    return c.json({ response });
  } catch (error) {
    appError('Erro no chat', error, 'ai-chat');
    return c.json({ error: 'Erro interno do servidor' }, 500);
  }
});

export default app;