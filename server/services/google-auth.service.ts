// server/services/google-auth.service.ts
import { OAuth2Client } from 'google-auth-library';
import { GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, GOOGLE_DRIVE_REDIRECT_URI } from '../config';

class GoogleAuthService {
  private oauth2Client: OAuth2Client;

  constructor() {
    if (!GOOGLE_OAUTH_CLIENT_ID || !GOOGLE_OAUTH_CLIENT_SECRET || !GOOGLE_DRIVE_REDIRECT_URI) {
      console.warn('[GoogleAuthService] Credenciais OAuth do Google não fornecidas. O serviço não funcionará.');
      // Lidar com a ausência de credenciais, talvez lançando um erro ou desabilitando funcionalidades.
      this.oauth2Client = new OAuth2Client(); // Inicializa vazio para evitar erros de tipo
      return;
    }

    this.oauth2Client = new OAuth2Client(
      GOOGLE_OAUTH_CLIENT_ID,
      GOOGLE_OAUTH_CLIENT_SECRET,
      GOOGLE_DRIVE_REDIRECT_URI
    );
  }

  /**
   * Gera a URL de autorização para o usuário conceder permissão.
   */
  public getAuthorizationUrl(): string {
    if (!GOOGLE_OAUTH_CLIENT_ID) return '';
    
    const scopes = [
      'https://www.googleapis.com/auth/drive.file', // Permissão para criar/modificar arquivos criados pelo app
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline', // Necessário para obter um refresh_token
      scope: scopes,
      prompt: 'consent', // Força o reaparecimento da tela de consentimento
    });
  }

  /**
   * Troca o código de autorização por tokens de acesso e de atualização.
   * @param code O código recebido do Google após o consentimento do usuário.
   */
  public async getTokens(code: string) {
    if (!GOOGLE_OAUTH_CLIENT_ID) throw new Error("Google Client ID não configurado.");
    
    const { tokens } = await this.oauth2Client.getToken(code);
    if (!tokens.access_token || !tokens.refresh_token || !tokens.expiry_date) {
        throw new Error('Falha ao obter tokens completos do Google.');
    }

    return {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiryDate: new Date(tokens.expiry_date),
    };
  }

  /**
   * Retorna um cliente OAuth2 autenticado para fazer chamadas à API.
   */
  public getAuthenticatedClient(accessToken: string, refreshToken: string, expiryDate: Date): OAuth2Client {
    if (!GOOGLE_OAUTH_CLIENT_ID) throw new Error("Google Client ID não configurado.");

    const authClient = new OAuth2Client(
      GOOGLE_OAUTH_CLIENT_ID,
      GOOGLE_OAUTH_CLIENT_SECRET,
      GOOGLE_DRIVE_REDIRECT_URI
    );

    authClient.setCredentials({
      access_token: accessToken,
      refresh_token: refreshToken,
      expiry_date: expiryDate.getTime(),
    });

    return authClient;
  }
}

export const googleAuthService = new GoogleAuthService();
