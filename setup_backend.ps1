Write-Host "🌙 Setting up Nocturne Backend" -ForegroundColor Cyan
Write-Host "================================`n" -ForegroundColor Cyan

$backendPath = "c:\Users\Hp\OneDrive\Documents\SE_Projects\Nocturne\nocturne-backend"

# Check if Python is installed
try {
    $pythonVersion = python --version
    Write-Host "✓ Python version: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Python is not installed. Please install from https://python.org/" -ForegroundColor Red
    exit 1
}

# Navigate to backend directory
Set-Location $backendPath

Write-Host "`n📦 Setting up development environment..." -ForegroundColor Yellow
python scripts/setup_dev.py

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n📊 Generating sample data..." -ForegroundColor Yellow
    python scripts/generate_sample_data.py
    
    Write-Host "`n🚀 Starting backend server..." -ForegroundColor Yellow
    Write-Host "Backend will be available at: http://localhost:8000" -ForegroundColor Cyan
    Write-Host "API docs available at: http://localhost:8000/docs`n" -ForegroundColor Cyan
    
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
} else {
    Write-Host "✗ Failed to setup backend" -ForegroundColor Red
    exit 1
}
