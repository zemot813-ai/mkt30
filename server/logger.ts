// server/logger.ts
import pino from 'pino';
import fs from 'fs';
import path from 'path';

// Criar diretório de logs se não existir
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Caminho do arquivo de log único
const logFilePath = path.join(logsDir, 'app.log');

// Configuração do logger com arquivo único
const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => {
      return { level: label.toUpperCase() };
    },
  },
}, pino.multistream([
  // Stream para console (desenvolvimento)
  {
    level: 'info',
    stream: pino.destination({
      dest: 1, // stdout
      sync: false
    })
  },
  // Stream para arquivo único (histórico completo)
  {
    level: 'debug',
    stream: pino.destination({
      dest: logFilePath,
      sync: false,
      mkdir: true
    })
  }
]));

// Função para log estruturado da aplicação
export function appLog(message: string, context: string = 'APP', data?: any) {
  const logData = {
    context,
    message,
    timestamp: new Date().toISOString(),
    ...(data && { data })
  };
  
  logger.info(logData);
}

// Função para log de erro
export function appError(message: string, error: any, context: string = 'ERROR') {
  const logData = {
    context,
    message,
    error: {
      message: error?.message || error,
      stack: error?.stack,
      name: error?.name
    },
    timestamp: new Date().toISOString()
  };
  
  logger.error(logData);
}

// Função para log de debug
export function appDebug(message: string, context: string = 'DEBUG', data?: any) {
  const logData = {
    context,
    message,
    timestamp: new Date().toISOString(),
    ...(data && { data })
  };
  
  logger.debug(logData);
}

// Função para log de warning
export function appWarn(message: string, context: string = 'WARN', data?: any) {
  const logData = {
    context,
    message,
    timestamp: new Date().toISOString(),
    ...(data && { data })
  };
  
  logger.warn(logData);
}

// Exportar logger principal
export { logger };

// Log de inicialização do sistema de logs
appLog('Sistema de logs inicializado', 'LOGGER', { 
  logFile: logFilePath,
  level: process.env.LOG_LEVEL || 'info'
});