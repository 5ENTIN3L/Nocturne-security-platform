Write-Host @"
    
    🌙 Nocturne SIEM - Complete Startup
    ===================================
    
"@ -ForegroundColor Cyan

Write-Host "Starting backend server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\nocturne-backend'; uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

Start-Sleep -Seconds 5

Write-Host "Starting frontend development server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\nocturne-frontend'; npm run dev"

Start-Sleep -Seconds 3

Write-Host @"

✅ Nocturne is starting!

🌐 Frontend: http://localhost:3000
🔧 Backend: http://localhost:8000
📚 API Docs: http://localhost:8000/docs

Waiting for servers to start...

"@ -ForegroundColor Green

Start-Sleep -Seconds 5

# Run integration test
Write-Host "Running integration tests...`n" -ForegroundColor Yellow
& "$PSScriptRoot\test_integration.ps1"

Write-Host "`nPress Enter to open frontend in browser..." -ForegroundColor Cyan
Read-Host
Start-Process "http://localhost:3000"
