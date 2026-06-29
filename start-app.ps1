Write-Host "Starting Partner Finder Platform..." -ForegroundColor Green

# Start Backend
Write-Host "Starting Backend API on Port 5000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev"

# Start Frontend
Write-Host "Starting Frontend Next.js app on Port 3000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host "Both servers are starting in separate windows!" -ForegroundColor Green
Write-Host "Please wait a few seconds for the frontend to compile, then visit: https://13.51.161.117:3000" -ForegroundColor Yellow
