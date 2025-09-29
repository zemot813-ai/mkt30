// server/index.ts
import dotenv from "dotenv";
dotenv.config();

import express, { type Request, Response, NextFunction } from "express";
import { sql } from 'drizzle-orm';
import { db } from './db'; // Importando a instância do banco
import { RouterSetup } from "./routes";
import { setupVite, serveStatic, log as serverLog } from "./vite";
import { appLog, appError } from "./logger";
import path from 'path';
import fs from 'fs';
import { UPLOADS_DIR_NAME, UPLOADS_PATH } from "./config";

// ✅ NOVA FUNÇÃO: Verifica e corrige o schema do banco de dados ao iniciar
async function ensureDatabaseSchema() {
  serverLog("Verificando schema do banco de dados...", 'db-check');
  try {
    // Verifica se a coluna 'google_id' existe
    const result = await db.execute(sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='users' AND column_name='google_id'
    `);

    // Se não retornar nenhuma linha, a coluna não existe
    if (result.rowCount === 0) {
      serverLog("Coluna 'google_id' não encontrada. Criando coluna...", 'db-check');
      // Adiciona a coluna e a sua restrição de unicidade
      await db.execute(sql`ALTER TABLE "users" ADD COLUMN "google_id" text;`);
      await db.execute(sql`ALTER TABLE "users" ADD CONSTRAINT "users_google_id_unique" UNIQUE("google_id");`);
      serverLog("Coluna 'google_id' criada com sucesso.", 'db-check');
    } else {
      serverLog("Schema do banco de dados está correto.", 'db-check');
    }
  } catch (error) {
    serverLog(`Erro durante a verificação do schema: ${error.message}`, 'db-check-error');
    // Decide se deve parar a aplicação ou continuar. Para este caso, vamos parar.
    process.exit(1);
  }
}


const app = express();

if (!fs.existsSync(UPLOADS_PATH)) {
    fs.mkdirSync(UPLOADS_PATH, { recursive: true });
    serverLog(`[ServerInit] Criado diretório de uploads em: ${UPLOADS_PATH}`, 'server-init');
}

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(`/${UPLOADS_DIR_NAME}`, (req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
});

app.use(`/${UPLOADS_DIR_NAME}`, express.static(UPLOADS_PATH));
serverLog(`[StaticServing] Servindo uploads de usuários a partir de /${UPLOADS_DIR_NAME} mapeado para ${UPLOADS_PATH}`, 'server-init');


app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;
  const originalResJson = res.json;
  res.json = function (bodyJson: any, ...args: any[]) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(this, [bodyJson, ...args as any]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse && Object.keys(capturedJsonResponse).length > 0) {
        const summary = JSON.stringify(capturedJsonResponse).substring(0, 100);
        logLine += ` :: ${summary}${summary.length === 100 ? '...' : ''}`;
      }
      if (logLine.length > 180) { logLine = logLine.slice(0, 179) + "…"; }
      serverLog(logLine, 'api-server');
    }
  });
  next();
});

(async () => {
  try {
    // ✅ CORREÇÃO: Executa a verificação do banco de dados ANTES de registrar as rotas
    await ensureDatabaseSchema();
  
    const server = await RouterSetup.registerRoutes(app);
    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      console.error("[GLOBAL_ERROR_HANDLER] Erro capturado:", err.message, err.stack ? `\nStack: ${err.stack}` : '');
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Erro interno do servidor.";
      if (!res.headersSent) {
        res.status(status).json({ error: message });
      } else {
        serverLog(`[GLOBAL_ERROR_HANDLER] Headers já enviados para ${status} ${message}`, 'error');
      }
    });

    serverLog(`Environment: NODE_ENV=${process.env.NODE_ENV}, app.get("env")=${app.get("env")}`, 'server-init');
    if (process.env.NODE_ENV === "development") {
      serverLog(`[ViteDev] Configurando Vite em modo de desenvolvimento...`, 'server-init');
      await setupVite(app, server);
    } else {
      serverLog(`[StaticServing] Configurando para servir arquivos estáticos em produção...`, 'server-init');
      serveStatic(app);
    }
    const port = process.env.PORT || 8000;
    server.listen({ port, host: "0.0.0.0", }, () => {
      serverLog(`Servidor HTTP iniciado e escutando na porta ${port} em modo ${process.env.NODE_ENV || 'development'}`, 'server-init');
    });
  } catch (error) {
    console.error("Falha crítica ao iniciar o servidor:", error);
    process.exit(1);
  }
})();
