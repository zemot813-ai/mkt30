// server/config.ts
import path from 'path';
import { fileURLToPath } from 'node:url';

import { getJWTSecret, getOpenRouterKey, getGoogleAPIKey } from './api-rotation';

// Configurações estáticas
export const AI_MODEL = process.env.AI_MODEL || 'x-ai/grok-4-fast:free';
export const OPENROUTER_BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';
export const PORT = process.env.PORT || 8000;
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';

// Funções para obter chaves com rotação automática
export const getJWTSecretKey = () => getJWTSecret() || 'sua-chave-secreta-super-segura-para-jwt';
export const getOpenRouterAPIKey = () => getOpenRouterKey() || '';
export const getGoogleDriveAPIKey = () => getGoogleAPIKey() || '';

// Compatibilidade com código legado (deprecated - use as funções acima)
export const JWT_SECRET = getJWTSecretKey();
export const OPENROUTER_API_KEY = getOpenRouterAPIKey();
export const GOOGLE_API_KEY = getGoogleDriveAPIKey();
export const APP_BASE_URL = process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;

// ✅ INÍCIO DA CORREÇÃO: Constantes de Caminho Absoluto
const __filename = fileURLToPath(import.meta.url);
// __dirname para o arquivo atual (seja em /server ou /dist)
const __dirname = path.dirname(__filename);
// Resolve o caminho para o diretório raiz do projeto (um nível acima)
export const PROJECT_ROOT = path.resolve(__dirname, '..');
export const UPLOADS_DIR_NAME = 'uploads';
export const UPLOADS_PATH = path.join(PROJECT_ROOT, UPLOADS_DIR_NAME);
// ✅ FIM DA CORREÇÃO
