# ConvertIQ Repository Setup Script for PowerShell
# This script initializes and pushes the ConvertIQ project to GitHub

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "ConvertIQ - GitHub Repository Setup" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Get project directory
$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectDir
Write-Host "🔹 Working directory: $ProjectDir" -ForegroundColor Yellow
Write-Host ""

# Step 1: Initialize git
if (-not (Test-Path .git)) {
    Write-Host "🔧 Initializing git repository..." -ForegroundColor Green
    git init
} else {
    Write-Host "✅ Git repository already initialized" -ForegroundColor Green
}
Write-Host ""

# Step 2: Configure git user
Write-Host "👤 Configuring git user..." -ForegroundColor Green
git config user.email "dilshankavishkasampath00@example.com"
git config user.name "Dilshan Kavishka Sampath"
Write-Host "✅ Git user configured" -ForegroundColor Green
Write-Host ""

# Step 3: Add files
Write-Host "📝 Staging files..." -ForegroundColor Green
git add .
Write-Host "✅ Files staged" -ForegroundColor Green
Write-Host ""

# Step 4: Create commit
Write-Host "💾 Creating commit..." -ForegroundColor Green
git commit -m "ConvertIQ: File conversion platform - Frontend and Backend"
Write-Host "✅ Commit created" -ForegroundColor Green
Write-Host ""

# Step 5: Rename branch
Write-Host "🌿 Renaming branch to 'main'..." -ForegroundColor Green
git branch -M main
Write-Host "✅ Branch renamed" -ForegroundColor Green
Write-Host ""

# Step 6: Add remote
Write-Host "🔗 Adding GitHub remote..." -ForegroundColor Green
$RemoteUrl = "https://github.com/dilshankavishkasampath00/ConvertIQ.git"
try {
    git remote get-url origin | Out-Null
    Write-Host "✅ Remote origin already configured" -ForegroundColor Green
} catch {
    git remote add origin $RemoteUrl
    Write-Host "✅ Remote origin added: $RemoteUrl" -ForegroundColor Green
}
Write-Host ""

# Step 7: Push to GitHub
Write-Host "🚀 Pushing to GitHub..." -ForegroundColor Green
git push -u origin main
Write-Host "✅ Pushed successfully!" -ForegroundColor Green
Write-Host ""

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "✨ Repository setup complete!" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "🌐 Repository URL: https://github.com/dilshankavishkasampath00/ConvertIQ" -ForegroundColor Yellow
Write-Host ""
Write-Host "📚 Next steps:" -ForegroundColor Yellow
Write-Host "  1. Read QUICK_START.md for deployment instructions" -ForegroundColor White
Write-Host "  2. Deploy frontend to Vercel" -ForegroundColor White
Write-Host "  3. Deploy backend to Render" -ForegroundColor White
Write-Host "  4. Connect them via environment variables" -ForegroundColor White
Write-Host ""
