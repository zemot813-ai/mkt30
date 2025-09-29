@echo off
echo ========================================
echo    CRIANDO BANCO MKTSET28
========================================
echo.

:: Definir senha atual
set PGPASSWORD=ec7b024c2dd549ae996a9dd063d94b36

:: Testar conexão PostgreSQL
echo [TESTE] Testando conexao PostgreSQL...
psql -U postgres -h localhost -c "SELECT version();" >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] Nao foi possivel conectar ao PostgreSQL!
    echo Verifique se PostgreSQL esta rodando
    pause
    exit /b 1
)
echo [OK] Conexao PostgreSQL funcionando!

:: Criar banco mktset28
echo [CRIACAO] Criando banco mktset28...
createdb -U postgres -h localhost mktset28 2>nul
if %errorlevel% equ 0 (
    echo [OK] Banco mktset28 criado com sucesso!
) else (
    echo [INFO] Banco mktset28 ja existe (normal)
)

:: Testar conexão com o banco
echo [TESTE] Testando conexao com banco mktset28...
psql -U postgres -h localhost -d mktset28 -c "SELECT 'Banco funcionando!' as status;" >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] Nao foi possivel conectar ao banco mktset28!
    pause
    exit /b 1
)
echo [OK] Conexao com banco mktset28 funcionando!

:: Executar migrações
echo [MIGRACAO] Executando migracoes do banco...
call npm run db:push
if %errorlevel% neq 0 (
    echo [ERRO] Falha nas migracoes!
    pause
    exit /b 1
)
echo [OK] Migracoes executadas com sucesso!

echo ========================================
echo    BANCO CONFIGURADO COM SUCESSO!
echo ========================================
echo.
echo Execute run-windows.bat para iniciar a aplicacao!
echo.
pause