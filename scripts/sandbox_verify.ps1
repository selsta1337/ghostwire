$ErrorActionPreference = "Stop"
Write-Host "=== [SANDBOX] Starting Ghostwire Isolated Verification ==="

if (Test-Path "backend") {
    Write-Host "[SANDBOX] Checking Python syntax..."
    python -m compileall -q backend

    if (Test-Path "backend/main.py") {
        Write-Host "[SANDBOX] Booting isolated FastAPI sandbox on port 8099..."
        $env:GHOSTWIRE_DB_PATH = "$env:TEMP\ghostwire_sandbox_$(Get-Random).db"
        $proc = Start-Process -FilePath "python" -ArgumentList "-m uvicorn backend.main:app --host 127.0.0.1 --port 8099" -PassThru -WindowStyle Hidden
        try {
            Start-Sleep -Seconds 3
            $resp = Invoke-WebRequest -Uri "http://127.0.0.1:8099/docs" -UseBasicParsing -TimeoutSec 5
            if ($resp.StatusCode -ne 200) { throw "Sandbox API returned HTTP $($resp.StatusCode)" }
            Write-Host "[SANDBOX] FastAPI sandbox responded 200 OK."
        }
        finally {
            Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
            Remove-Item $env:GHOSTWIRE_DB_PATH -Force -ErrorAction SilentlyContinue
        }
    }
}

if (Test-Path "apps/web/package.json") {
    Write-Host "[SANDBOX] Running Oxlint and Vite build check..."
    Push-Location "apps/web"
    try {
        npm run lint
        npm run build
    }
    finally {
        Pop-Location
    }
}

Write-Host "=== [SANDBOX] ALL CHECKS PASSED ==="