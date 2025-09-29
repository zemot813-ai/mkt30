@echo off
setlocal enabledelayedexpansion
echo ========================================
echo    MKTSET28 - INICIANDO APLICACAO
echo ========================================
echo.

:: Verificar se arquivo .env existe
if not exist ".env" (
    echo [ERRO] Arquivo .env nao encontrado!
    echo Execute install.bat primeiro para configurar a aplicacao
    pause
    exit /b 1
)

:: Verificar se node_modules existe
if not exist "node_modules" (
    echo [ERRO] Dependencias nao instaladas!
    echo Execute install.bat primeiro para instalar as dependencias
    pause
    exit /b 1
)

:: Verificar se PostgreSQL esta rodando
echo [INFO] Verificando conexao com PostgreSQL...
set PGPASSWORD=db9093dd55b14f52988650b020404560
pg_isready -h localhost -p 5432 -U postgres >nul 2>&1
if %errorlevel% neq 0 (
    echo [AVISO] PostgreSQL nao esta rodando ou nao acessivel
    echo Tentando iniciar servico PostgreSQL...
    net start postgresql-x64-17 >nul 2>&1
    if !errorlevel! neq 0 (
        net start postgresql-x64-16 >nul 2>&1
        if !errorlevel! neq 0 (
            net start postgresql-x64-15 >nul 2>&1
            if !errorlevel! neq 0 (
                echo [AVISO] Nao foi possivel iniciar PostgreSQL automaticamente
                echo Por favor, inicie o PostgreSQL manualmente
            )
        )
    )
)

:: Instalar dependencias se necessario
echo [VERIFICACAO] Verificando dependencias...
if not exist "node_modules\cross-env" (
    echo [INFO] Instalando dependencias necessarias...
    npm install cross-env rimraf
)

:: Definir variaveis de ambiente
set NODE_ENV=development
set PORT=8000

echo [INFO] Iniciando servidor na porta %PORT%...
echo [INFO] A aplicacao sera aberta automaticamente no navegador
echo [INFO] URL: http://localhost:%PORT%
echo.
echo [LOG] Logs da aplicacao serao salvos em logs/app.log
echo [LOG] Para parar a aplicacao, pressione Ctrl+C
echo.

:: Aguardar alguns segundos e abrir navegador
timeout /t 3 /nobreak >nul
start http://localhost:%PORT%

:: Iniciar aplicacao com cross-env
echo [COMANDO] Executando: npx cross-env NODE_ENV=development PORT=8000 tsx server/index.ts
call npx cross-env NODE_ENV=development PORT=8000 tsx server/index.ts

echo.
echo [INFO] Aplicacao encerrada
pause