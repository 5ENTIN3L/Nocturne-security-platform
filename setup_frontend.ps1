Write-Host "🌙 Setting up Nocturne Frontend" -ForegroundColor Cyan
Write-Host "================================`n" -ForegroundColor Cyan

$frontendPath = "c:\Users\Hp\OneDrive\Documents\SE_Projects\Nocturne\nocturne-frontend"

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js is not installed. Please install from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check if npm is installed
try {
    $npmVersion = npm --version
    Write-Host "✓ npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ npm is not installed" -ForegroundColor Red
    exit 1
}

# Navigate to frontend directory
Set-Location $frontendPath

Write-Host "`n📦 Installing dependencies..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Dependencies installed successfully`n" -ForegroundColor Green
    
    Write-Host "🚀 Starting development server..." -ForegroundColor Yellow
    Write-Host "Frontend will be available at: http://localhost:3000" -ForegroundColor Cyan
    Write-Host "API proxy will forward requests to: http://localhost:8000`n" -ForegroundColor Cyan
    
    npm run dev
} else {
    Write-Host "✗ Failed to install dependencies" -ForegroundColor Red
    exit 1
}
