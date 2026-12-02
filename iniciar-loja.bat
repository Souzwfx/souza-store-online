@echo off
setlocal EnableExtensions
chcp 65001 >nul
title Souza Store Online - Servidor

cd /d "%~dp0"

set "PORT=3000"
set "URL=http://localhost:%PORT%"
set "OPEN_BROWSER=1"
if /I "%~1"=="--no-browser" set "OPEN_BROWSER=0"

echo.
echo  ============================================
echo   SOUZA STORE ONLINE
echo  ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Node.js nao foi encontrado.
  echo Instale a versao LTS em https://nodejs.org
  echo Depois de instalar, feche e abra este arquivo novamente.
  echo.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERRO] npm nao foi encontrado.
  echo Reinstale o Node.js LTS em https://nodejs.org
  echo.
  pause
  exit /b 1
)

if not exist ".env" (
  echo [ERRO] O arquivo .env nao foi encontrado.
  echo Copie o arquivo .env.example para .env e preencha os dados.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/3] Instalando dependencias...
  call npm install
  if errorlevel 1 (
    echo.
    echo [ERRO] Nao foi possivel instalar as dependencias.
    echo Verifique sua conexao com a internet e tente novamente.
    echo.
    pause
    exit /b 1
  )
  echo.
)

if not exist "node_modules\.prisma\client\index.js" (
  echo [2/3] Preparando o Prisma...
  call npx prisma generate
  if errorlevel 1 (
    echo.
    echo [ERRO] Nao foi possivel preparar o Prisma.
    echo.
    pause
    exit /b 1
  )
  echo.
)

netstat -ano | findstr /R /C:":%PORT% .*LISTENING" >nul
if not errorlevel 1 (
  echo [OK] A loja ja esta rodando em %URL%
  if "%OPEN_BROWSER%"=="1" start "" "%URL%"
  echo.
  echo Se a pagina nao abrir, acesse manualmente:
  echo %URL%
  echo.
  exit /b 0
)

echo [3/3] Iniciando o servidor...
echo.
echo  Loja:   %URL%
echo  Painel: %URL%/admin
echo.
echo  IMPORTANTE: nao feche esta janela enquanto estiver usando a loja.
echo  Para parar o servidor, pressione Ctrl+C.
echo.

if "%OPEN_BROWSER%"=="1" (
  start "" powershell -NoProfile -WindowStyle Hidden -Command "$url='%URL%'; for ($i=0; $i -lt 60; $i++) { try { Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 2 | Out-Null; Start-Process $url; break } catch { Start-Sleep -Seconds 1 } }"
)

call npm run dev

echo.
echo O servidor foi encerrado.
echo.
pause
