// server/api-rotation.ts
import { appLog, appError, appWarn } from './logger';

/**
 * Sistema de rotação automática de APIs
 * Suporta rotação ilimitada de chaves de API
 */
export class APIRotationService {
  private static instance: APIRotationService;
  private rotationCounters: Map<string, number> = new Map();
  private failedKeys: Map<string, Set<string>> = new Map();
  private lastRotationTime: Map<string, number> = new Map();

  private constructor() {}

  static getInstance(): APIRotationService {
    if (!APIRotationService.instance) {
      APIRotationService.instance = new APIRotationService();
    }
    return APIRotationService.instance;
  }

  /**
   * Obtém todas as chaves de API disponíveis para um prefixo
   * @param prefix Prefixo da variável de ambiente (ex: 'JWT_SECRET', 'OPENROUTER_API_KEY')
   * @returns Array de chaves disponíveis
   */
  private getAvailableKeys(prefix: string): string[] {
    const keys: string[] = [];
    
    // Adiciona a chave principal
    const mainKey = process.env[prefix];
    if (mainKey && mainKey.trim()) {
      keys.push(mainKey.trim());
    }

    // Adiciona chaves numeradas (1, 2, 3, ...)
    let index = 1;
    while (true) {
      const key = process.env[`${prefix}_${index}`];
      if (!key || !key.trim()) {
        break;
      }
      keys.push(key.trim());
      index++;
    }

    // Remove chaves que falharam recentemente
    const failedSet = this.failedKeys.get(prefix) || new Set();
    const validKeys = keys.filter(key => !failedSet.has(key));

    // Se todas as chaves falharam, limpa a lista de falhas e retorna todas
    if (validKeys.length === 0 && keys.length > 0) {
      appWarn(`Todas as chaves ${prefix} falharam, limpando lista de falhas`, 'API_ROTATION');
      this.failedKeys.delete(prefix);
      return keys;
    }

    return validKeys;
  }

  /**
   * Obtém a próxima chave de API na rotação
   * @param prefix Prefixo da variável de ambiente
   * @returns Próxima chave disponível ou null se nenhuma disponível
   */
  getNextKey(prefix: string): string | null {
    const availableKeys = this.getAvailableKeys(prefix);
    
    if (availableKeys.length === 0) {
      appError(`Nenhuma chave disponível para ${prefix}`, new Error('No keys available'), 'API_ROTATION');
      return null;
    }

    // Obtém o contador atual
    const currentIndex = this.rotationCounters.get(prefix) || 0;
    const nextIndex = currentIndex % availableKeys.length;
    
    // Atualiza o contador para a próxima rotação
    this.rotationCounters.set(prefix, nextIndex + 1);
    this.lastRotationTime.set(prefix, Date.now());

    const selectedKey = availableKeys[nextIndex];
    
    appLog(`Chave selecionada para ${prefix}`, 'API_ROTATION', {
      keyIndex: nextIndex + 1,
      totalKeys: availableKeys.length,
      keyPreview: selectedKey.substring(0, 8) + '...'
    });

    return selectedKey;
  }

  /**
   * Marca uma chave como falhada temporariamente
   * @param prefix Prefixo da variável de ambiente
   * @param key Chave que falhou
   * @param duration Duração em ms para manter a chave como falhada (padrão: 5 minutos)
   */
  markKeyAsFailed(prefix: string, key: string, duration: number = 5 * 60 * 1000): void {
    if (!this.failedKeys.has(prefix)) {
      this.failedKeys.set(prefix, new Set());
    }
    
    this.failedKeys.get(prefix)!.add(key);
    
    appWarn(`Chave marcada como falhada para ${prefix}`, 'API_ROTATION', {
      keyPreview: key.substring(0, 8) + '...',
      durationMs: duration
    });

    // Remove a chave da lista de falhas após o tempo especificado
    setTimeout(() => {
      const failedSet = this.failedKeys.get(prefix);
      if (failedSet) {
        failedSet.delete(key);
        appLog(`Chave reabilitada para ${prefix}`, 'API_ROTATION', {
          keyPreview: key.substring(0, 8) + '...'
        });
      }
    }, duration);
  }

  /**
   * Obtém estatísticas da rotação
   * @param prefix Prefixo da variável de ambiente
   */
  getRotationStats(prefix: string): {
    totalKeys: number;
    availableKeys: number;
    failedKeys: number;
    currentIndex: number;
    lastRotation: number | null;
  } {
    const allKeys = this.getAvailableKeys(prefix);
    const failedSet = this.failedKeys.get(prefix) || new Set();
    
    return {
      totalKeys: allKeys.length + failedSet.size,
      availableKeys: allKeys.length,
      failedKeys: failedSet.size,
      currentIndex: this.rotationCounters.get(prefix) || 0,
      lastRotation: this.lastRotationTime.get(prefix) || null
    };
  }

  /**
   * Força a rotação para a próxima chave
   * @param prefix Prefixo da variável de ambiente
   */
  forceRotation(prefix: string): string | null {
    const currentCounter = this.rotationCounters.get(prefix) || 0;
    this.rotationCounters.set(prefix, currentCounter + 1);
    return this.getNextKey(prefix);
  }

  /**
   * Limpa todas as chaves falhadas para um prefixo
   * @param prefix Prefixo da variável de ambiente
   */
  clearFailedKeys(prefix: string): void {
    this.failedKeys.delete(prefix);
    appLog(`Lista de chaves falhadas limpa para ${prefix}`, 'API_ROTATION');
  }

  /**
   * Obtém todas as estatísticas de rotação
   */
  getAllStats(): Record<string, any> {
    const stats: Record<string, any> = {};
    
    // Coleta estatísticas para todos os prefixos conhecidos
    const knownPrefixes = [
      'JWT_SECRET',
      'OPENROUTER_API_KEY', 
      'GOOGLE_API_KEY',
      'META_ACCESS_TOKEN',
      'SHOPIFY_API_KEY',
      'HOTMART_CLIENT_SECRET'
    ];

    for (const prefix of knownPrefixes) {
      const prefixStats = this.getRotationStats(prefix);
      if (prefixStats.totalKeys > 0) {
        stats[prefix] = prefixStats;
      }
    }

    return stats;
  }
}

// Instância singleton
export const apiRotation = APIRotationService.getInstance();

// Funções de conveniência para chaves específicas
export const getJWTSecret = () => apiRotation.getNextKey('JWT_SECRET');
export const getOpenRouterKey = () => apiRotation.getNextKey('OPENROUTER_API_KEY');
export const getGoogleAPIKey = () => apiRotation.getNextKey('GOOGLE_API_KEY');

// Funções para marcar chaves como falhadas
export const markJWTSecretFailed = (key: string) => apiRotation.markKeyAsFailed('JWT_SECRET', key);
export const markOpenRouterKeyFailed = (key: string) => apiRotation.markKeyAsFailed('OPENROUTER_API_KEY', key);
export const markGoogleAPIKeyFailed = (key: string) => apiRotation.markKeyAsFailed('GOOGLE_API_KEY', key);

// Log de inicialização
appLog('Sistema de rotação de APIs inicializado', 'API_ROTATION', {
  stats: apiRotation.getAllStats()
});