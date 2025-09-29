// server/routes/creatives.ts
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import * as fs from 'fs';
import * as path from 'path';
import { insertCreativeSchema, selectCreativeSchema } from '@shared/schema';
import { db } from '@db';
import { creatives } from '@db/schema';
import { eq } from 'drizzle-orm';

import multer from 'multer';
import { createMiddleware } from 'hono/factory';

const app = new Hono();

// Configuração do multer para upload de arquivos
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const fileExtension = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + fileExtension);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|mp4|mov|avi|webm|pdf|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Tipo de arquivo não permitido'));
    }
  }
});

// Middleware para multer no Hono
const multerMiddleware = createMiddleware(async (c, next) => {
  return new Promise((resolve, reject) => {
    upload.single('file')(c.req.raw as any, c.res as any, (err: any) => {
      if (err) {
        reject(err);
      } else {
        resolve(undefined);
      }
    });
  }).then(() => next()).catch((err) => {
    return c.json({ error: err.message }, 400);
  });
});

// Rota para servir arquivos estáticos
app.get('/uploads/*', async (c) => {
  const filePath = c.req.path.replace('/api/creatives', '');
  const fullPath = path.join(process.cwd(), filePath);
  
  try {
    if (fs.existsSync(fullPath)) {
      const stat = fs.statSync(fullPath);
      if (stat.isFile()) {
        const file = fs.readFileSync(fullPath);
        const ext = path.extname(fullPath).toLowerCase();
        
        let contentType = 'application/octet-stream';
        switch (ext) {
          case '.jpg':
          case '.jpeg':
            contentType = 'image/jpeg';
            break;
          case '.png':
            contentType = 'image/png';
            break;
          case '.gif':
            contentType = 'image/gif';
            break;
          case '.mp4':
            contentType = 'video/mp4';
            break;
          case '.webm':
            contentType = 'video/webm';
            break;
          case '.pdf':
            contentType = 'application/pdf';
            break;
        }
        
        c.header('Content-Type', contentType);
        c.header('Cache-Control', 'public, max-age=31536000');
        return c.body(file);
      }
    }
    return c.notFound();
  } catch (error) {
    return c.json({ error: 'Arquivo não encontrado' }, 404);
  }
});

// Listar criativos
app.get('/', async (c) => {
  const campaignId = c.req.query('campaignId');
  
  try {
    let creativesData;
    if (campaignId && campaignId !== 'all') {
      creativesData = await db.select().from(creatives).where(eq(creatives.campaignId, parseInt(campaignId)));
    } else {
      creativesData = await db.select().from(creatives);
    }
    
    return c.json(creativesData);
  } catch (error) {
    console.error('Erro ao buscar criativos:', error);
    return c.json({ error: 'Erro interno do servidor' }, 500);
  }
});

// Criar criativo com upload local
app.post('/', multerMiddleware, async (c) => {
  try {
    const body = c.req.raw as any;
    const file = (body as any).file;
    
    // Parse dos dados do formulário
    const formData = await c.req.formData();
    const name = formData.get('name') as string;
    const type = formData.get('type') as string;
    const status = formData.get('status') as string || 'pending';
    const campaignId = formData.get('campaignId');
    const platforms = formData.get('platforms');
    const content = formData.get('content') as string;

    // Validação básica
    if (!name) {
      return c.json({ error: 'Nome é obrigatório' }, 400);
    }

    let fileUrl = null;
    let thumbnailUrl = null;

    // Se há arquivo, processar upload local
    if (file) {
      const relativePath = `/api/creatives/uploads/${file.filename}`;
      fileUrl = `${c.req.url.split('/api')[0]}${relativePath}`;
      
      // Para imagens, usar a mesma URL como thumbnail
      if (type === 'image' && file.mimetype.startsWith('image/')) {
        thumbnailUrl = fileUrl;
      }
    }

    // Preparar dados para inserção
    const creativeData = {
      name,
      type,
      status,
      fileUrl,
      thumbnailUrl,
      content: content || null,
      campaignId: campaignId && campaignId !== 'null' ? parseInt(campaignId as string) : null,
      platforms: platforms ? JSON.parse(platforms as string) : [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const [newCreative] = await db.insert(creatives).values(creativeData).returning();
    
    return c.json(newCreative);
  } catch (error) {
    console.error('Erro ao criar criativo:', error);
    return c.json({ error: 'Erro interno do servidor' }, 500);
  }
});

// Atualizar criativo
app.put('/:id', multerMiddleware, async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    const body = c.req.raw as any;
    const file = (body as any).file;
    
    // Buscar criativo existente
    const existingCreative = await db.select().from(creatives).where(eq(creatives.id, id)).limit(1);
    if (existingCreative.length === 0) {
      return c.json({ error: 'Criativo não encontrado' }, 404);
    }

    // Parse dos dados do formulário
    const formData = await c.req.formData();
    const name = formData.get('name') as string;
    const type = formData.get('type') as string;
    const status = formData.get('status') as string;
    const campaignId = formData.get('campaignId');
    const platforms = formData.get('platforms');
    const content = formData.get('content') as string;

    let fileUrl = existingCreative[0].fileUrl;
    let thumbnailUrl = existingCreative[0].thumbnailUrl;

    // Se há novo arquivo, processar upload
    if (file) {
      // Remover arquivo antigo se existir e for local
      if (fileUrl && fileUrl.includes('/uploads/')) {
        const oldFilePath = path.join(process.cwd(), 'uploads', path.basename(fileUrl));
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }

      const relativePath = `/api/creatives/uploads/${file.filename}`;
      fileUrl = `${c.req.url.split('/api')[0]}${relativePath}`;
      
      if (type === 'image' && file.mimetype.startsWith('image/')) {
        thumbnailUrl = fileUrl;
      }
    }

    // Preparar dados para atualização
    const updateData = {
      name,
      type,
      status,
      fileUrl,
      thumbnailUrl,
      content: content || null,
      campaignId: campaignId && campaignId !== 'null' ? parseInt(campaignId as string) : null,
      platforms: platforms ? JSON.parse(platforms as string) : [],
      updatedAt: new Date(),
    };

    const [updatedCreative] = await db.update(creatives)
      .set(updateData)
      .where(eq(creatives.id, id))
      .returning();
    
    return c.json(updatedCreative);
  } catch (error) {
    console.error('Erro ao atualizar criativo:', error);
    return c.json({ error: 'Erro interno do servidor' }, 500);
  }
});

// Deletar criativo
app.delete('/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    // Buscar criativo para remover arquivo se necessário
    const existingCreative = await db.select().from(creatives).where(eq(creatives.id, id)).limit(1);
    
    if (existingCreative.length === 0) {
      return c.json({ error: 'Criativo não encontrado' }, 404);
    }

    // Remover arquivo local se existir
    const creative = existingCreative[0];
    if (creative.fileUrl && creative.fileUrl.includes('/uploads/')) {
      const filePath = path.join(process.cwd(), 'uploads', path.basename(creative.fileUrl));
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (error) {
          console.error('Erro ao remover arquivo:', error);
        }
      }
    }

    // Deletar do banco de dados
    await db.delete(creatives).where(eq(creatives.id, id));
    
    return c.json({ message: 'Criativo deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar criativo:', error);
    return c.json({ error: 'Erro interno do servidor' }, 500);
  }
});

// Rota para upload local simples
app.post('/upload', multerMiddleware, async (c) => {
  try {
    const body = c.req.raw as any;
    const file = (body as any).file;
    
    if (!file) {
      return c.json({ error: 'Arquivo é obrigatório' }, 400);
    }

    // Parse dos dados do formulário
    const formData = await c.req.formData();
    const name = formData.get('name') as string;
    const campaignId = formData.get('campaignId');

    if (!name) {
      return c.json({ error: 'Nome é obrigatório' }, 400);
    }

    // Processar upload local
    const relativePath = `/api/creatives/uploads/${file.filename}`;
    const fileUrl = `${c.req.url.split('/api')[0]}${relativePath}`;

    // Determinar tipo baseado no mimetype
    let type: 'image' | 'video' | 'other' = 'other';
    if (file.mimetype.startsWith('image/')) {
      type = 'image';
    } else if (file.mimetype.startsWith('video/')) {
      type = 'video';
    }

    // Preparar dados para inserção
    const creativeData = {
      name,
      type,
      status: 'pending' as const,
      fileUrl,
      thumbnailUrl: type === 'image' ? fileUrl : null,
      content: null,
      campaignId: campaignId && campaignId !== 'null' ? parseInt(campaignId as string) : null,
      platforms: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const [newCreative] = await db.insert(creatives).values(creativeData).returning();
    
    return c.json(newCreative);
  } catch (error) {
    console.error('Erro no upload local:', error);
    return c.json({ error: 'Erro interno do servidor' }, 500);
  }
});





export default app;
