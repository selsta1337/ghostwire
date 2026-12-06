Write-Host "=== [SANDBOX] Starting Ghostwire Isolated Verification ==="
& "C:\Users\Asus\AppData\Local\Programs\Python\Python313\python.exe" -m compileall -q backend
if ($LASTEXITCODE -ne 0) { exit 1 }
if (Test-Path "backend/tests") {
    & "C:\Users\Asus\AppData\Local\Programs\Python\Python313\python.exe" -m pytest -q
    if ($LASTEXITCODE -ne 0) { exit 1 }
}
$proc = Start-Process -FilePath "C:\Users\Asus\AppData\Local\Programs\Python\Python313\python.exe" -ArgumentList "-m", "uvicorn", "backend.main:app", "--host", "127.0.0.1", "--port", "8099" -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 3
try {
    $resp = Invoke-RestMethod -Uri "http://127.0.0.1:8099/ledger/verify" -TimeoutSec 10
    if (-not $resp.valid) { throw "Ledger invalid" }
    Write-Host "[SANDBOX] FastAPI sandbox responded 200 OK."
} finally {
    Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
}
Write-Host "=== [SANDBOX] ALL CHECKS PASSED ==="
