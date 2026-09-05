# ============================================================
# QRForge — Windows Setup Script (PowerShell)
# ============================================================
# This script installs dependencies, sets up environment files,
# and initializes the database. It does NOT start the app and
# does NOT delete or overwrite any existing .env files.
#
# Usage (from the QRForge root folder, in PowerShell):
#   .\setup.ps1
# ============================================================

Write-Host ""
Write-Host "QRForge Setup" -ForegroundColor Cyan
Write-Host "=============" -ForegroundColor Cyan
Write-Host ""

# --- Check Node.js ---
$nodeVersion = node -v 2>$null
if (-not $nodeVersion) {
    Write-Host "ERROR: Node.js was not found. Install Node.js 18+ from https://nodejs.org and re-run this script." -ForegroundColor Red
    exit 1
}
Write-Host "Found Node.js $nodeVersion" -ForegroundColor Green

# --- Backend: install dependencies ---
Write-Host ""
Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
Push-Location backend
npm install
if ($LASTEXITCODE -ne 0) { Write-Host "Backend npm install failed." -ForegroundColor Red; Pop-Location; exit 1 }

# --- Backend: .env file ---
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created backend\.env from .env.example — edit it if needed (defaults work out of the box with SQLite)." -ForegroundColor Green
} else {
    Write-Host "backend\.env already exists — leaving it untouched." -ForegroundColor Gray
}

# --- Backend: Prisma generate + migrate ---
Write-Host ""
Write-Host "Generating Prisma client..." -ForegroundColor Yellow
npx prisma generate
if ($LASTEXITCODE -ne 0) { Write-Host "Prisma generate failed." -ForegroundColor Red; Pop-Location; exit 1 }

Write-Host "Running database migration (creates dev.db)..." -ForegroundColor Yellow
npx prisma migrate dev --name init
if ($LASTEXITCODE -ne 0) { Write-Host "Prisma migrate failed." -ForegroundColor Red; Pop-Location; exit 1 }

Write-Host "Seeding demo data..." -ForegroundColor Yellow
npm run seed
Pop-Location

# --- Frontend: install dependencies ---
Write-Host ""
Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
Push-Location frontend
npm install
if ($LASTEXITCODE -ne 0) { Write-Host "Frontend npm install failed." -ForegroundColor Red; Pop-Location; exit 1 }
Pop-Location

# --- Root: install concurrently for `npm run dev` ---
Write-Host ""
Write-Host "Installing root dev dependencies..." -ForegroundColor Yellow
npm install

Write-Host ""
Write-Host "Setup complete!" -ForegroundColor Cyan
Write-Host ""
Write-Host "To start QRForge, run:" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor Green
Write-Host ""
Write-Host "Then open http://localhost:5173 in your browser." -ForegroundColor White
Write-Host "Demo login: demo@qrforge.app / Demo1234" -ForegroundColor White
Write-Host ""
