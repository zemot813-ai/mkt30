@echo off
setlocal enabledelayedexpansion
echo ========================================
echo    MKTSET28 - INSTALACAO AUTOMATICA
echo ========================================
echo.

:: Verificar se Node.js esta instalado
echo [VERIFICACAO] Testando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] Node.js nao encontrado!
    echo Por favor, instale o Node.js 18+ de: https://nodejs.org/
    pause
    exit /b 1
)

echo [INFO] Node.js encontrado: 
node --version

:: Verificar se npm esta disponivel
echo [VERIFICACAO] Testando npm...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] npm nao encontrado!
    echo Tentando usar npx...
    npx --version >nul 2>&1
    if !errorlevel! neq 0 (
        echo [ERRO] npm e npx nao encontrados!
        pause
        exit /b 1
    )
    echo [INFO] Usando npx como alternativa
    set NPM_CMD=npx
) else (
    echo [INFO] npm encontrado:
    npm --version
    set NPM_CMD=npm
)
echo.

:: Verificar se package.json existe
if not exist "package.json" (
    echo [ERRO] package.json nao encontrado no diretorio atual!
    echo Certifique-se de estar no diretorio correto do projeto mktset28
    pause
    exit /b 1
)

:: Instalar dependencias do servidor
echo [INSTALACAO] Instalando dependencias do servidor...
echo [DEBUG] Executando: %NPM_CMD% install
call %NPM_CMD% install
set SERVER_ERROR=%errorlevel%
if %SERVER_ERROR% neq 0 (
    echo [ERRO] Falha na instalacao das dependencias do servidor! (Codigo: %SERVER_ERROR%)
    echo [DEBUG] Tentando com --force...
    call %NPM_CMD% install --force
    if !errorlevel! neq 0 (
        echo [ERRO] Falha mesmo com --force!
        echo [SUGESTAO] Tente executar manualmente: npm install
        pause
        exit /b 1
    )
    echo [INFO] Instalacao bem-sucedida com --force
)

:: Verificar se diretorio client existe
if not exist "client" (
    echo [ERRO] Diretorio 'client' nao encontrado!
    echo Estrutura do projeto pode estar incorreta
    pause
    exit /b 1
)

:: Instalar dependencias do cliente
echo [INSTALACAO] Instalando dependencias do cliente...
cd client

if not exist "package.json" (
    echo [ERRO] package.json nao encontrado no diretorio client!
    cd ..
    pause
    exit /b 1
)

echo [DEBUG] Executando: %NPM_CMD% install (no diretorio client)
call %NPM_CMD% install
set CLIENT_ERROR=%errorlevel%
if %CLIENT_ERROR% neq 0 (
    echo [ERRO] Falha na instalacao das dependencias do cliente! (Codigo: %CLIENT_ERROR%)
    echo [DEBUG] Tentando com --force...
    call %NPM_CMD% install --force
    if !errorlevel! neq 0 (
        echo [ERRO] Falha mesmo com --force!
        echo [SUGESTAO] Tente executar manualmente: cd client && npm install
        cd ..
        pause
        exit /b 1
    )
    echo [INFO] Instalacao bem-sucedida com --force
)

cd ..

:: Criar diretorio de uploads se nao existir
if not exist "uploads" (
    echo [SETUP] Criando diretorio de uploads...
    mkdir uploads
)

:: Criar diretorio de logs se nao existir
if not exist "logs" (
    echo [SETUP] Criando diretorio de logs...
    mkdir logs
)

:: Verificar se arquivo .env existe
if not exist ".env" (
    echo [SETUP] Arquivo .env nao encontrado!
    echo Copiando .env.example para .env...
    copy .env.example .env
    echo.
    echo [IMPORTANTE] Configure suas chaves de API no arquivo .env antes de executar!
    echo - OpenRouter API Keys (OPENROUTER_API_KEY_1, OPENROUTER_API_KEY_2, etc.)
    echo - JWT Secrets (JWT_SECRET_1, JWT_SECRET_2, etc.)
    echo - Configuracoes do banco PostgreSQL
    echo.
)

echo ========================================
echo    INSTALACAO CONCLUIDA COM SUCESSO!
echo ========================================
echo.
echo Proximos passos:
echo 1. Configure o arquivo .env com suas chaves de API
echo 2. Execute setup-database.bat para configurar o PostgreSQL
echo 3. Execute run.bat para iniciar a aplicacao
echo.
pause