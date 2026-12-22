# Inicia backend FastAPI (porta 8000) e frontend Vite (porta 5173) em janelas separadas
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

$pythonCmd = "python"
if (-not (Get-Command $pythonCmd -ErrorAction SilentlyContinue)) {
    $alt = "C:\Users\TI03\AppData\Local\Python\bin\python.exe"
    if (Test-Path $alt) { $pythonCmd = $alt }
}

Write-Host "Iniciando backend FastAPI (porta 8000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; & '$pythonCmd' -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

if (Get-Command npm -ErrorAction SilentlyContinue) {
    Write-Host "Iniciando frontend Vite (porta 5173)..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontend'; npm run dev"
} else {
    Write-Host "Node.js/npm não encontrado. Instale com: winget install OpenJS.NodeJS.LTS" -ForegroundColor Yellow
}
