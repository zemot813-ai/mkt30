@echo off
echo ========================================
echo    MKTSET28 - CONFIGURACAO DO BANCO
echo ========================================
echo.

:: Verificar se PostgreSQL esta instalado
echo [VERIFICACAO] Testando PostgreSQL...
psql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] PostgreSQL nao encontrado. Iniciando instalacao...
    echo.
    
    :: Verificar se chocolatey esta instalado
    echo [VERIFICACAO] Testando Chocolatey...
    choco --version >nul 2>&1
    if %errorlevel% neq 0 (
        echo [INFO] Chocolatey nao encontrado. Instalando...
        powershell -Command "Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))"
        if %errorlevel% neq 0 (
            echo [ERRO] Falha na instalacao do Chocolatey!
            echo Por favor, instale o PostgreSQL manualmente de: https://www.postgresql.org/download/windows/
            pause
            exit /b 1
        )
        echo [INFO] Chocolatey instalado com sucesso!
    ) else (
        echo [INFO] Chocolatey ja esta instalado:
        choco --version
    )
    
    echo [INFO] Instalando PostgreSQL via Chocolatey...
    echo [COMANDO] choco install postgresql --params "/Password:postgres" -y
    choco install postgresql --params "/Password:postgres" -y
    if %errorlevel% neq 0 (
        echo [ERRO] Falha na instalacao do PostgreSQL via Chocolatey!
        echo.
        echo [ALTERNATIVA] Tentando instalacao manual...
        echo Baixe e instale de: https://www.postgresql.org/download/windows/
        echo.
        echo Configuracoes recomendadas:
        echo - Usuario: postgres
        echo - Senha: postgres
        echo - Porta: 5432
        echo.
        echo Apos instalar manualmente, execute este script novamente.
        pause
        exit /b 1
    )
    
    echo [INFO] PostgreSQL instalado com sucesso!
    echo Usuario: postgres
    echo Senha: postgres
    echo.
    
    :: Aguardar servico iniciar
    echo [INFO] Aguardando servico PostgreSQL iniciar...
    timeout /t 10 /nobreak >nul
)

echo [INFO] PostgreSQL encontrado:
psql --version

:: Verificar se o arquivo .env existe
if not exist ".env" (
    echo [ERRO] Arquivo .env nao encontrado!
    echo Execute install.bat primeiro para criar o arquivo .env
    pause
    exit /b 1
)

:: Criar banco de dados
echo [SETUP] Criando banco de dados mktset28...
set PGPASSWORD=postgres
createdb -U postgres -h localhost mktset28 2>nul
if %errorlevel% equ 0 (
    echo [INFO] Banco de dados criado com sucesso!
) else (
    echo [INFO] Banco de dados ja existe ou erro na criacao
)

:: Executar migracoes
echo [SETUP] Executando migracoes do banco...
call npm run db:push
if %errorlevel% neq 0 (
    echo [ERRO] Falha na execucao das migracoes!
    echo Verifique se:
    echo - PostgreSQL esta rodando
    echo - As configuracoes do banco no .env estao corretas
    echo - O usuario postgres tem permissoes adequadas
    pause
    exit /b 1
)

echo ========================================
echo    BANCO CONFIGURADO COM SUCESSO!
echo ========================================
echo.
echo Configuracoes do banco:
echo - Host: localhost
echo - Porta: 5432
echo - Banco: mktset28
echo - Usuario: postgres
echo - Senha: postgres
echo.
echo Execute run.bat para iniciar a aplicacao!
echo.
pause