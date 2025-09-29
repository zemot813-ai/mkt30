// server/routes.ts
import type { Express, Request, Response, NextFunction, ErrorRequestHandler } from "express";
import express from "express";
import { createServer, type Server as HttpServer } from "http";
import { storage } from "./storage";
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import axios from 'axios';
import * as schemaShared from "../shared/schema";
import { ZodError } from "zod";
import { OAuth2Client } from 'google-auth-library';
import { db } from './db';
import { eq } from 'drizzle-orm';
import { getJWTSecretKey, UPLOADS_DIR_NAME, UPLOADS_PATH, APP_BASE_URL, GOOGLE_CLIENT_ID } from './config';
import { markJWTSecretFailed } from './api-rotation';
import { openRouterService } from './openrouter';
import { WhatsappConnectionService } from './services/whatsapp-connection.service';
import { handleMCPConversation } from "./mcp_handler";
import { googleDriveService } from './services/google-drive.service';

// --- Configuração de Upload ---
const LP_ASSETS_DIR = path.join(UPLOADS_PATH, 'lp-assets');
const CREATIVES_ASSETS_DIR = path.join(UPLOADS_PATH, 'creatives-assets');
const MCP_ATTACHMENTS_DIR = path.join(UPLOADS_PATH, 'mcp-attachments');

[LP_ASSETS_DIR, CREATIVES_ASSETS_DIR, MCP_ATTACHMENTS_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const creativesUpload = multer({ storage: multer.diskStorage({ destination: (req, file, cb) => cb(null, CREATIVES_ASSETS_DIR), filename: (req, file, cb) => { const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9); cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname)); } }), limits: { fileSize: 15 * 1024 * 1024 } });
const lpAssetUpload = multer({ storage: multer.diskStorage({ destination: (req, file, cb) => cb(null, LP_ASSETS_DIR), filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_').toLowerCase()) }), limits: { fileSize: 5 * 1024 * 1024 } });
const mcpAttachmentUpload = multer({ storage: multer.diskStorage({ destination: (req, file, cb) => cb(null, MCP_ATTACHMENTS_DIR), filename: (req, file, cb) => { const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9); cb(null, 'mcp-attachment-' + uniqueSuffix + path.extname(file.originalname)); } }), limits: { fileSize: 5 * 1024 * 1024 } });


// --- Tipos e Middlewares ---
export interface AuthenticatedRequest extends Request { user?: schemaShared.User; }

const authenticateToken = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (process.env.FORCE_AUTH_BYPASS === 'true') {
        const user = await storage.getUser(1) || await storage.createUser({ username: 'admin_bypass', email: 'admin@example.com' });
        req.user = user;
        return next();
    }
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Token não fornecido.' });
    try {
        const jwtSecret = getJWTSecretKey();
        const decoded = jwt.verify(token, jwtSecret) as { userId: number };
        const user = await storage.getUser(decoded.userId);
        if (!user) return res.status(401).json({ error: 'Usuário não encontrado ou token inválido.' });
        req.user = user;
        next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) return res.status(401).json({ error: 'Token expirado.' });
        if (error instanceof jwt.JsonWebTokenError) return res.status(403).json({ error: 'Token inválido.' });
        next(error);
    }
};

const whatsappServiceInstances = new Map<number, WhatsappConnectionService>();
function getWhatsappServiceForUser(userId: number): WhatsappConnectionService {
    if (!whatsappServiceInstances.has(userId)) {
        whatsappServiceInstances.set(userId, new WhatsappConnectionService(userId));
    }
    return whatsappServiceInstances.get(userId)!;
}

// OpenRouter service já inicializado via import

// --- Função Principal de Setup das Rotas ---
async function doRegisterRoutes(app: Express): Promise<HttpServer> {
    app.use(express.json({ limit: "10mb" }));
    app.use(express.urlencoded({ extended: true, limit: "10mb" }));

    const publicRouter = express.Router();
    const apiRouter = express.Router();
    const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

    const handleZodError: ErrorRequestHandler = (err, req, res, next) => {
        if (err instanceof ZodError) return res.status(400).json({ error: "Erro de validação.", details: err.errors });
        next(err);
    };
    const handleError: ErrorRequestHandler = (err, req, res, next) => {
        console.error(err);
        res.status(err.statusCode || 500).json({ error: err.message || "Erro interno do servidor." });
    };

    // --- ROTAS PÚBLICAS E DE AUTENTICAÇÃO ---
    publicRouter.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));
    publicRouter.post('/auth/register', async (req, res, next) => { try { const data = schemaShared.insertUserSchema.parse(req.body); const existing = await storage.getUserByEmail(data.email); if (existing) return res.status(409).json({ error: 'Email já cadastrado.' }); const user = await storage.createUser(data); const jwtSecret = getJWTSecretKey(); const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: '7d' }); res.status(201).json({ user: { id: user.id, username: user.username, email: user.email }, token }); } catch (e) { next(e); } });
    publicRouter.post('/auth/login', async (req, res, next) => { try { const { email, password } = req.body; if (!email || !password) return res.status(400).json({ error: 'Email e senha são obrigatórios.' }); const user = await storage.getUserByEmail(email); if (!user || !user.password) return res.status(401).json({ error: 'Credenciais inválidas.' }); const isValid = await storage.validatePassword(password, user.password); if (!isValid) return res.status(401).json({ error: 'Credenciais inválidas.' }); const jwtSecret = getJWTSecretKey(); const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: '7d' }); res.json({ user: { id: user.id, username: user.username, email: user.email }, token }); } catch (e) { next(e); } });
    
    publicRouter.post('/auth/google', async (req, res, next) => {
      try {
        const { credential } = req.body;
        if (!credential) return res.status(400).json({ error: "Credencial do Google não fornecida." });
        if (!GOOGLE_CLIENT_ID) return res.status(500).json({ error: "Google Client ID não configurado no servidor." });

        const ticket = await googleClient.verifyIdToken({
          idToken: credential,
          audience: GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        if (!payload || !payload.email || !payload.name || !payload.sub) {
          return res.status(400).json({ error: 'Não foi possível obter informações do perfil do Google.' });
        }

        let user = await storage.getUserByEmail(payload.email);

        if (!user) {
          user = await storage.createUser({
            email: payload.email,
            username: payload.name,
            googleId: payload.sub,
          });
        } else if (!user.googleId) {
            const [updatedUser] = await db.update(schemaShared.users).set({ googleId: payload.sub }).where(eq(schemaShared.users.id, user.id)).returning();
            user = updatedUser || user;
        }
        
        const jwtSecret = getJWTSecretKey();
        const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: '7d' });
        res.json({ user: { id: user.id, username: user.username, email: user.email }, token });

      } catch (error) {
        console.error("Erro na autenticação com Google:", error);
        next(new Error("Falha na autenticação com Google. Token inválido ou expirado."));
      }
    });

    publicRouter.get('/landingpages/slug/:slug', async (req, res, next) => { try { const lp = await storage.getLandingPageBySlug(req.params.slug); if (!lp) return res.status(404).json({ error: 'Página não encontrada' }); res.json(lp); } catch(e) { next(e); }});

    // MIDDLEWARE DE AUTENTICAÇÃO PARA AS ROTAS ABAIXO
    apiRouter.use(authenticateToken);

    // --- ROTAS PROTEGIDAS ---

    apiRouter.get('/dashboard', async (req: AuthenticatedRequest, res, next) => { try { res.json(await storage.getDashboardData(req.user!.id)); } catch (e) { next(e); }});
    apiRouter.get('/campaigns', async (req: AuthenticatedRequest, res, next) => { try { res.json(await storage.getCampaigns(req.user!.id)); } catch (e) { next(e); }});
    apiRouter.post('/campaigns', async (req: AuthenticatedRequest, res, next) => { try { const data = schemaShared.insertCampaignSchema.parse(req.body); res.status(201).json(await storage.createCampaign({ ...data, userId: req.user!.id })); } catch (e) { next(e); }});
    apiRouter.get('/campaigns/:id', async (req: AuthenticatedRequest, res, next) => { try { res.json(await storage.getCampaign(parseInt(req.params.id), req.user!.id)); } catch(e) { next(e); }});
    apiRouter.put('/campaigns/:id', async (req: AuthenticatedRequest, res, next) => { try { const data = schemaShared.insertCampaignSchema.partial().parse(req.body); res.json(await storage.updateCampaign(parseInt(req.params.id), data, req.user!.id)); } catch (e) { next(e); } });
    apiRouter.delete('/campaigns/:id', async (req: AuthenticatedRequest, res, next) => { try { await storage.deleteCampaign(parseInt(req.params.id), req.user!.id); res.status(204).send(); } catch (e) { next(e); } });
    
    apiRouter.get('/creatives', async (req: AuthenticatedRequest, res, next) => { try {
      const campaignIdQuery = req.query.campaignId as string;
      let campaignId: number | null | undefined = undefined;
      if (campaignIdQuery === 'null' || campaignIdQuery === 'none') {
          campaignId = null;
      } else if (campaignIdQuery) {
          campaignId = parseInt(campaignIdQuery);
      }
      res.json(await storage.getCreatives(req.user!.id, campaignId));
    } catch (e) { next(e); }});

    apiRouter.post('/creatives', creativesUpload.single('file'), async (req: AuthenticatedRequest, res, next) => {
        try {
            // ✅ CORREÇÃO: Usar APP_BASE_URL para criar o URL absoluto do arquivo.
            const fileUrl = req.file ? `${APP_BASE_URL}/${UPLOADS_DIR_NAME}/creatives-assets/${req.file.filename}` : req.body.fileUrl || null;
            const data = schemaShared.insertCreativeSchema.parse({ ...req.body, fileUrl });
            const creative = await storage.createCreative({ ...data, userId: req.user!.id });
            res.status(201).json(creative);
        } catch (e) {
            next(e);
        }
    });

    apiRouter.put('/creatives/:id', creativesUpload.single('file'), async (req: AuthenticatedRequest, res, next) => {
        try {
            const id = parseInt(req.params.id);
            const userId = req.user!.id;
            const existingCreative = await storage.getCreative(id, userId);
            if (!existingCreative) return res.status(404).json({ error: "Criativo não encontrado ou não pertence ao usuário." });

            const { userId: _, ...updateDataRaw } = req.body;
            let updateData = schemaShared.insertCreativeSchema.partial().parse(updateDataRaw);

            if (req.file) {
                // ✅ CORREÇÃO: Usar APP_BASE_URL para o novo arquivo.
                updateData.fileUrl = `${APP_BASE_URL}/${UPLOADS_DIR_NAME}/creatives-assets/${req.file.filename}`;
                if (existingCreative.fileUrl) {
                    try {
                        const oldFileName = path.basename(new URL(existingCreative.fileUrl).pathname);
                        const oldFilePath = path.join(CREATIVES_ASSETS_DIR, oldFileName);
                        if (fs.existsSync(oldFilePath)) fs.unlinkSync(oldFilePath);
                    } catch (e) {
                        console.error("Falha ao deletar arquivo antigo em PUT:", e);
                    }
                }
            }
            const updatedCreative = await storage.updateCreative(id, updateData, userId);
            if (!updatedCreative) return res.status(404).json({error: "Falha ao atualizar criativo"});
            res.json(updatedCreative);
        } catch(e) {
            if (req.file) fs.unlink(req.file.path, (err) => { if (err) console.error("Erro ao limpar arquivo após falha no PUT:", err); });
            next(e);
        }
    });

    apiRouter.delete('/creatives/:id', async (req: AuthenticatedRequest, res, next) => { try { await storage.deleteCreative(parseInt(req.params.id), req.user!.id); res.status(204).send(); } catch (e) { next(e); } });
    apiRouter.get('/creatives/from-drive/:folderId', async (req: AuthenticatedRequest, res, next) => { try { const { folderId } = req.params; if (!folderId) { return res.status(400).json({ error: 'O ID da pasta do Google Drive é obrigatório.' }); } const files = await googleDriveService.listFilesFromFolder(folderId); res.json(files); } catch (error: any) { if (error.message.includes('não encontrada') || error.message.includes('Acesso negado')) { return res.status(403).json({ error: error.message }); } next(error); }});
    
    apiRouter.post('/creatives/import-from-drive', async (req: AuthenticatedRequest, res, next) => {
        try {
          const { campaignId, files } = req.body;
          const userId = req.user!.id; 
      
          if (!Array.isArray(files) || files.length === 0) {
            return res.status(400).json({ error: 'Lista de arquivos é obrigatória.' });
          }
      
          const createdCreatives = [];
          for (const file of files) {
            const downloadUrl = file.webContentLink;
            if (!downloadUrl) continue;
      
            const response = await axios({ method: 'get', url: downloadUrl, responseType: 'stream' });
      
            const ext = path.extname(file.name || '').toLowerCase() || '.jpg';
            const newFilename = `gdrive-import-${Date.now()}-${Math.round(Math.random() * 1E9)}${ext}`;
            const localFilePath = path.join(CREATIVES_ASSETS_DIR, newFilename);
            
            // ✅ CORREÇÃO: Usar APP_BASE_URL para criar o URL absoluto do arquivo importado.
            const publicFileUrl = `${APP_BASE_URL}/${UPLOADS_DIR_NAME}/creatives-assets/${newFilename}`;
      
            const writer = fs.createWriteStream(localFilePath);
            response.data.pipe(writer);
      
            await new Promise((resolve, reject) => {
                writer.on('finish', resolve);
                writer.on('error', reject);
            });
            
            let type: 'image' | 'video' | 'text' = 'image';
            if (['.mp4', '.mov', '.avi', '.webm'].includes(ext)) { type = 'video'; }
      
            const dataToValidate = {
              campaignId: campaignId ? parseInt(campaignId) : null,
              name: file.name.replace(/\.[^/.]+$/, "") || 'Criativo importado',
              type,
              fileUrl: publicFileUrl,
              thumbnailUrl: file.thumbnailLink,
              status: 'pending',
            };
            
            const validatedData = schemaShared.insertCreativeSchema.parse(dataToValidate);
            
            const newCreative = await storage.createCreative({ ...validatedData, userId });
            createdCreatives.push(newCreative);
          }
      
          res.status(201).json({
            message: `${createdCreatives.length} criativo(s) importado(s) com sucesso!`,
            data: createdCreatives,
          });
        } catch (error) {
          console.error("Erro no processo de importação do Google Drive:", error);
          next(error);
        }
    });

    apiRouter.get('/funnels', async (req: AuthenticatedRequest, res, next) => { try { res.json(await storage.getFunnels(req.user!.id, req.query.campaignId ? Number(req.query.campaignId) : undefined)); } catch (e) { next(e); }});
    apiRouter.post('/funnels', async (req: AuthenticatedRequest, res, next) => { try { const data = schemaShared.insertFunnelSchema.parse(req.body); res.status(201).json(await storage.createFunnel({ ...data, userId: req.user!.id })); } catch(e){ next(e); }});
    apiRouter.get('/metrics/campaign/:campaignId', async (req: AuthenticatedRequest, res, next) => { try { res.json(await storage.getMetricsForCampaign(parseInt(req.params.campaignId), req.user!.id)); } catch(e){ next(e); }});
    apiRouter.get('/copies', async (req: AuthenticatedRequest, res, next) => { try { const { campaignId, phase, purpose, search } = req.query; res.json(await storage.getCopies(req.user!.id, campaignId ? Number(campaignId) : undefined, phase as string, purpose as string, search as string)); } catch (e) { next(e); } });
    apiRouter.post('/copies', async (req: AuthenticatedRequest, res, next) => { try { const data = schemaShared.insertCopySchema.parse(req.body); res.status(201).json(await storage.createCopy({ ...data, userId: req.user!.id })); } catch (e) { next(e); } });
    apiRouter.delete('/copies/:id', async (req: AuthenticatedRequest, res, next) => { try { await storage.deleteCopy(parseInt(req.params.id), req.user!.id); res.status(204).send(); } catch (e) { next(e); }});
    apiRouter.get('/landingpages', async (req: AuthenticatedRequest, res, next) => { try { res.json(await storage.getLandingPages(req.user!.id)); } catch (e) { next(e); }});
    apiRouter.post('/landingpages', async (req: AuthenticatedRequest, res, next) => { try { const lpData = schemaShared.insertLandingPageSchema.parse({ ...req.body, userId: req.user!.id }); res.status(201).json(await storage.createLandingPage(lpData)); } catch(e){ next(e); }});
    apiRouter.get('/landingpages/studio-project/:studioProjectId', async (req: AuthenticatedRequest, res, next) => { try { const lp = await storage.getLandingPageByStudioProjectId(req.params.studioProjectId, req.user!.id); if (!lp) return res.status(404).json({ error: 'Projeto não encontrado.' }); res.json({ project: lp.grapesJsData || {} }); } catch(e){ next(e); }});
    apiRouter.put('/landingpages/:id', async (req: AuthenticatedRequest, res, next) => { try { const lpData = schemaShared.insertLandingPageSchema.partial().parse(req.body); res.json(await storage.updateLandingPage(parseInt(req.params.id), lpData, req.user!.id)); } catch(e){ next(e); }});
    apiRouter.delete('/landingpages/:id', async (req: AuthenticatedRequest, res, next) => { try { await storage.deleteLandingPage(parseInt(req.params.id), req.user!.id); res.status(204).send(); } catch(e){ next(e); }});
    apiRouter.post('/assets/lp-upload', lpAssetUpload.single('file'), (req: AuthenticatedRequest, res, next) => { try { if (!req.file) return res.status(400).json({ error: "Nenhum arquivo enviado." }); const publicUrl = `${APP_BASE_URL}/${UPLOADS_DIR_NAME}/lp-assets/${req.file.filename}`; res.status(200).json([{ src: publicUrl }]); } catch(e){ next(e); }});
    apiRouter.post('/assets/lp-delete', async (req: AuthenticatedRequest, res, next) => { try { const { assets } = req.body; if (Array.isArray(assets)) { assets.forEach(asset => { try { const filename = path.basename(new URL(asset.src).pathname); const filePath = path.join(LP_ASSETS_DIR, filename); if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch (e) { console.warn(`Erro ao deletar asset: ${asset.src}`, e); } }); } res.status(200).json({ message: "Solicitação processada." }); } catch(e){ next(e); }});
    apiRouter.get('/budgets', async (req: AuthenticatedRequest, res, next) => { try { res.json(await storage.getBudgets(req.user!.id, req.query.campaignId ? Number(req.query.campaignId) : undefined)); } catch (e) { next(e); }});
    apiRouter.post('/budgets', async (req: AuthenticatedRequest, res, next) => { try { const data = schemaShared.insertBudgetSchema.parse(req.body); res.status(201).json(await storage.createBudget({ ...data, userId: req.user!.id })); } catch (e) { next(e); }});
    apiRouter.get('/alerts', async (req: AuthenticatedRequest, res, next) => { try { res.json(await storage.getAlerts(req.user!.id, req.query.unread === 'true')); } catch(e){ next(e); }});
    apiRouter.put('/alerts/:id/read', async (req: AuthenticatedRequest, res, next) => { try { await storage.markAlertAsRead(parseInt(req.params.id), req.user!.id); res.status(200).json({ success: true }); } catch (e) { next(e); }});
    apiRouter.get('/flows', async (req: AuthenticatedRequest, res, next) => { try { const userId = req.user!.id; const campaignIdQuery = req.query.campaignId as string | undefined; const campaignId = campaignIdQuery === 'null' ? null : (campaignIdQuery ? parseInt(campaignIdQuery, 10) : undefined); res.json(await storage.getFlows(userId, campaignId)); } catch (e) { next(e); }});
    apiRouter.get('/flows/:id', async (req: AuthenticatedRequest, res, next) => { try { const flow = await storage.getFlow(parseInt(req.params.id), req.user!.id); return flow ? res.json(flow) : res.status(404).json({ error: 'Fluxo não encontrado.' }); } catch (e) { next(e); }});
    apiRouter.post('/flows', async (req: AuthenticatedRequest, res, next) => { try { const data = schemaShared.insertFlowSchema.parse(req.body); res.status(201).json(await storage.createFlow({ ...data, userId: req.user!.id })); } catch(e){ next(e); }});
    apiRouter.put('/flows/:id', async (req: AuthenticatedRequest, res, next) => { try { const data = schemaShared.insertFlowSchema.partial().parse(req.body); res.json(await storage.updateFlow(parseInt(req.params.id), data, req.user!.id)); } catch(e) { next(e); }});
    apiRouter.delete('/flows/:id', async (req: AuthenticatedRequest, res, next) => { try { await storage.deleteFlow(parseInt(req.params.id), req.user!.id); res.status(204).send(); } catch(e){ next(e); }});
    apiRouter.post('/whatsapp/connect', async (req: AuthenticatedRequest, res, next) => { try { const service = getWhatsappServiceForUser(req.user!.id); await service.connectToWhatsApp(); res.status(202).json({ message: "Iniciando conexão." }); } catch(e) { next(e); }});
    apiRouter.get('/whatsapp/status', async (req: AuthenticatedRequest, res, next) => { try { const status = WhatsappConnectionService.getStatus(req.user!.id); res.json(status); } catch(e){ next(e); }});
    apiRouter.post('/whatsapp/disconnect', async (req: AuthenticatedRequest, res, next) => { try { const service = getWhatsappServiceForUser(req.user!.id); await service.disconnectWhatsApp(); res.json({ message: "Desconexão solicitada." }); } catch(e){ next(e); }});
    apiRouter.post('/whatsapp/reload-flow', (req, res) => res.json({ message: "Recarga solicitada." }));
    apiRouter.get('/whatsapp/contacts', async (req: AuthenticatedRequest, res, next) => { try { res.json(await storage.getContacts(req.user!.id)); } catch(e){ next(e); }});
    apiRouter.get('/whatsapp/messages', async (req: AuthenticatedRequest, res, next) => { try { const contactNumber = req.query.contactNumber as string; if(!contactNumber) return res.status(400).json({ error: "Número do contato é obrigatório."}); res.json(await storage.getMessages(req.user!.id, contactNumber)); } catch(e){ next(e); }});
    apiRouter.post('/whatsapp/messages', async (req: AuthenticatedRequest, res, next) => { try { const { contactNumber, message } = schemaShared.insertWhatsappMessageSchema.pick({contactNumber: true, message: true}).parse(req.body); const service = getWhatsappServiceForUser(req.user!.id); const fullJid = contactNumber.endsWith('@s.whatsapp.net') ? contactNumber : `${contactNumber}@s.whatsapp.net`; await service.sendMessage(fullJid, { text: message }); const savedMessage = await storage.createMessage({ contactNumber, message, direction: 'outgoing', userId: req.user!.id }); res.status(201).json(savedMessage); } catch (e) { next(e); } });
    apiRouter.post('/mcp/converse', async (req: AuthenticatedRequest, res, next) => { try { const { message, sessionId, attachmentUrl } = req.body; const payload = await handleMCPConversation(req.user!.id, message, sessionId, attachmentUrl); res.json(payload); } catch(e) { next(e); }});
    apiRouter.post('/chat/sessions', async (req: AuthenticatedRequest, res, next) => { try { const data = schemaShared.insertChatSessionSchema.parse(req.body); res.status(201).json(await storage.createChatSession(req.user!.id, data.title)); } catch(e) { next(e); }});
    apiRouter.get('/chat/sessions', async (req: AuthenticatedRequest, res, next) => { try { res.json(await storage.getChatSessions(req.user!.id)); } catch(e){ next(e); }});
    apiRouter.get('/chat/sessions/:sessionId/messages', async (req: AuthenticatedRequest, res, next) => { try { res.json(await storage.getChatMessages(parseInt(req.params.sessionId), req.user!.id)); } catch(e){ next(e); }});
    apiRouter.put('/chat/sessions/:sessionId/title', async (req: AuthenticatedRequest, res, next) => { try { const updated = await storage.updateChatSessionTitle(parseInt(req.params.sessionId), req.user!.id, req.body.title); res.json(updated); } catch(e){ next(e); }});
    apiRouter.delete('/chat/sessions/:sessionId', async (req: AuthenticatedRequest, res, next) => { try { await storage.deleteChatSession(parseInt(req.params.sessionId), req.user!.id); res.status(204).send(); } catch(e){ next(e); }});

    // Rotas de IA
    apiRouter.post('/ai/generate-copy', async (req: AuthenticatedRequest, res, next) => {
        try {
            const { purpose, details, product, audience, tone, platform } = req.body;
            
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
            
            let generatedData;
            try {
                generatedData = JSON.parse(response);
            } catch (parseError) {
                generatedData = {
                    title: "Copy Gerada",
                    content: response,
                    cta: "Saiba mais",
                    hashtags: [],
                    description: "Copy gerada pela IA"
                };
            }

            res.json([generatedData]);
        } catch (error) {
            next(error);
        }
    });

    apiRouter.post('/ai/generate-ideas', async (req: AuthenticatedRequest, res, next) => {
        try {
            const { product, audience, objective } = req.body;
            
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
            
            let parsedResult;
            try {
                parsedResult = JSON.parse(response);
            } catch (parseError) {
                const lines = response.split('\n').filter(line => line.trim().length > 0);
                parsedResult = {
                    contentIdeas: lines.slice(0, 5)
                };
            }

            const ideas = parsedResult.contentIdeas || [];
            res.json(ideas);
        } catch (error) {
            next(error);
        }
    });

    apiRouter.post('/ai/optimize-copy', async (req: AuthenticatedRequest, res, next) => {
        try {
            const { originalCopy, purposeKey, objective, tone } = req.body;
            
            const prompt = `Analise e otimize a seguinte copy, originalmente criada para a finalidade de "${purposeKey}" com o objetivo de "${objective}" e tom "${tone}". A copy é: '${originalCopy}'. Retorne uma versão otimizada e, opcionalmente, uma breve nota sobre as mudanças feitas.

Responda em JSON com os campos:
{
  "optimizedCopy": "copy otimizada aqui",
  "optimizationNotes": "breve nota sobre as mudanças (opcional)"
}`;

            const response = await openRouterService.generateText(prompt);
            
            let optimizedData;
            try {
                optimizedData = JSON.parse(response);
            } catch (parseError) {
                optimizedData = {
                    optimizedCopy: response,
                    optimizationNotes: "Copy otimizada pela IA"
                };
            }

            res.json(optimizedData);
        } catch (error) {
            next(error);
        }
    });
    
    // --- REGISTRO DOS ROUTERS ---
    app.use('/api', publicRouter);
    app.use('/api', apiRouter);
    app.use(handleZodError);
    app.use(handleError);

    return createServer(app);
}

export const RouterSetup = {
    registerRoutes: doRegisterRoutes
};
