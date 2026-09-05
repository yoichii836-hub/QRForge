@echo off
REM ============================================================
REM QRForge — Windows Setup Script (Command Prompt)
REM ============================================================
REM Usage (from the QRForge root folder):
REM   setup.bat
REM ============================================================

echo.
echo QRForge Setup
echo =============
echo.

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js was not found. Install Node.js 18+ from https://nodejs.org and re-run this script.
    exit /b 1
)

echo Installing backend dependencies...
cd backend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo Backend npm install failed.
    exit /b 1
)

if not exist ".env" (
    copy .env.example .env
    echo Created backend\.env from .env.example
) else (
    echo backend\.env already exists — leaving it untouched.
)

echo.
echo Generating Prisma client...
call npx prisma generate
if %ERRORLEVEL% NEQ 0 (
    echo Prisma generate failed.
    exit /b 1
)

echo Running database migration...
call npx prisma migrate dev --name init
if %ERRORLEVEL% NEQ 0 (
    echo Prisma migrate failed.
    exit /b 1
)

echo Seeding demo data...
call npm run seed

cd ..

echo.
echo Installing frontend dependencies...
cd frontend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo Frontend npm install failed.
    exit /b 1
)
cd ..

echo.
echo Installing root dev dependencies...
call npm install

echo.
echo Setup complete!
echo.
echo To start QRForge, run:
echo   npm run dev
echo.
echo Then open http://localhost:5173 in your browser.
echo Demo login: demo@qrforge.app / Demo1234
echo.
