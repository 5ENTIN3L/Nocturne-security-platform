Write-Host "🧪 Testing Nocturne Integration" -ForegroundColor Cyan
Write-Host "================================`n" -ForegroundColor Cyan

$backendUrl = "http://localhost:8000"
$frontendUrl = "http://localhost:3000"

# Test 1: Backend Health Check
Write-Host "Test 1: Backend Health Check..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$backendUrl/" -Method Get -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "✓ Backend is running" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ Backend is not responding" -ForegroundColor Red
    Write-Host "  Please start: uvicorn app.main:app --reload" -ForegroundColor Yellow
    exit 1
}

# Test 2: Get Alerts
Write-Host "`nTest 2: Fetch Alerts..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$backendUrl/alerts/?limit=5" -Method Get
    Write-Host "✓ Alerts endpoint working ($($response.Count) alerts)" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to fetch alerts" -ForegroundColor Red
}

# Test 3: Get Audits
Write-Host "`nTest 3: Fetch Audit Logs..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$backendUrl/audits/?limit=5" -Method Get
    Write-Host "✓ Audits endpoint working ($($response.Count) entries)" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to fetch audits" -ForegroundColor Red
}

# Test 4: Get Honeypots
Write-Host "`nTest 4: Fetch Honeypots..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$backendUrl/api/honeypots/" -Method Get
    Write-Host "✓ Honeypots endpoint working ($($response.Count) honeypots)" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to fetch honeypots" -ForegroundColor Red
}

# Test 5: Frontend Health
Write-Host "`nTest 5: Frontend Health Check..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri $frontendUrl -Method Get -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "✓ Frontend is running" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ Frontend is not responding" -ForegroundColor Red
    Write-Host "  Please start: npm run dev" -ForegroundColor Yellow
}

Write-Host "`n" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host "✅ Integration Test Complete!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host "`nAccess Points:" -ForegroundColor Yellow
Write-Host "  Frontend: $frontendUrl" -ForegroundColor Cyan
Write-Host "  Backend: $backendUrl" -ForegroundColor Cyan
Write-Host "  API Docs: $backendUrl/docs" -ForegroundColor Cyan
