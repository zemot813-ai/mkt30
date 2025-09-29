// server/services/google-drive.service.ts
import { google, drive_v3 } from 'googleapis';
import { getGoogleDriveAPIKey } from '../config';
import { markGoogleAPIKeyFailed } from '../api-rotation';
import { OAuth2Client } from 'google-auth-library';
import { Readable } from 'stream';
import { appLog, appError } from '../logger';

export interface GoogleDriveFile {
  id: string;
  name: string;
  thumbnailLink?: string;
  webViewLink?: string;
  webContentLink?: string;
  iconLink?: string;
}

class GoogleDriveService {
  private getCurrentAPIKey(): string | null {
    return getGoogleDriveAPIKey();
  }

  private getDriveWithCurrentKey(): drive_v3.Drive | null {
    const apiKey = this.getCurrentAPIKey();
    if (!apiKey) {
      appError('Nenhuma chave Google API disponível', new Error('No API key'), 'GOOGLE_DRIVE');
      return null;
    }
    return google.drive({ version: 'v3', auth: apiKey });
  }
  
  private getDriveWithAuth(authClient: OAuth2Client): drive_v3.Drive {
    return google.drive({ version: 'v3', auth: authClient });
  }

  public async listFilesFromFolder(folderId: string): Promise<GoogleDriveFile[]> {
    let currentApiKey: string | null = null;
    
    try {
      const drive = this.getDriveWithCurrentKey();
      if (!drive) {
        throw new Error('Serviço do Google Drive não inicializado. Verifique as API Keys.');
      }

      currentApiKey = this.getCurrentAPIKey();
      
      appLog(`Listando arquivos da pasta ${folderId}`, 'GOOGLE_DRIVE', {
        keyPreview: currentApiKey?.substring(0, 8) + '...'
      });

      const response = await drive.files.list({
        q: `'${folderId}' in parents and trashed = false`,
        fields: 'files(id, name, thumbnailLink, webViewLink, webContentLink, iconLink)',
        pageSize: 200,
      });

      if (!response.data.files) return [];
      
      appLog(`${response.data.files.length} arquivos encontrados`, 'GOOGLE_DRIVE');
      return response.data.files as GoogleDriveFile[];
      
    } catch (error: any) {
      // Se erro de autenticação ou quota, marca a chave como falhada
      if (currentApiKey && (error.code === 401 || error.code === 403 || error.code === 429)) {
        markGoogleAPIKeyFailed(currentApiKey);
        appError(`Chave Google API falhada (${error.code})`, error, 'GOOGLE_DRIVE');
        
        // Tenta com uma nova chave
        return this.listFilesFromFolder(folderId);
      }
      
      appError(`Erro ao buscar arquivos da pasta ${folderId}`, error, 'GOOGLE_DRIVE');
      
      if (error.code === 404) throw new Error('Pasta não encontrada. Verifique o ID e as permissões de compartilhamento.');
      if (error.code === 403) throw new Error('Acesso negado. A pasta precisa ser compartilhada publicamente ("Qualquer pessoa com o link").');
      throw new Error('Falha ao comunicar com a API do Google Drive.');
    }
  }

  public async uploadFileToFolder(
    authClient: OAuth2Client,
    file: Express.Multer.File,
    folderId: string
  ): Promise<GoogleDriveFile | null> {
    const drive = this.getDriveWithAuth(authClient);
    const fileMetadata = {
      name: file.originalname,
      parents: [folderId],
    };
    const media = {
      mimeType: file.mimetype,
      body: Readable.from(file.buffer),
    };

    try {
      const response = await drive.files.create({
        requestBody: fileMetadata,
        media: media,
        fields: 'id, name, webViewLink, thumbnailLink, webContentLink',
      });
      
      const fileId = response.data.id;
      if (!fileId) throw new Error("O Google Drive não retornou um ID para o ficheiro enviado.");

      // Torna o ficheiro público para que possa ser visualizado
      await drive.permissions.create({
        fileId: fileId,
        requestBody: {
          role: 'reader',
          type: 'anyone',
        },
      });

      return response.data as GoogleDriveFile;
    } catch (error: any) {
      console.error('[GoogleDriveService] Erro ao fazer upload para o Google Drive:', error.message);
      throw new Error('Falha no upload do arquivo para o Google Drive.');
    }
  }
}

export const googleDriveService = new GoogleDriveService();
