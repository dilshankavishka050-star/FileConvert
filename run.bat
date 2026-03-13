@echo off
REM ConvertIQ Repository Setup Script for Windows
REM This script initializes and pushes the ConvertIQ project to GitHub

echo.
echo ==========================================
echo ConvertIQ - GitHub Repository Setup
echo ==========================================
echo.

REM Get current directory
cd /d "%~dp0"
echo Working directory: %cd%
echo.

REM Step 1: Check if git is initialized
if not exist .git (
    echo Initializing git repository...
    call git init
) else (
    echo Git repository already initialized
)
echo.

REM Step 2: Configure git user
echo Configuring git user...
call git config user.email "dilshankavishkasampath00@example.com"
call git config user.name "Dilshan Kavishka Sampath"
echo.

REM Step 3: Add files
echo Staging files...
call git add .
echo Files staged
echo.

REM Step 4: Create commit
echo Creating commit...
call git commit -m "ConvertIQ: File conversion platform - Frontend and Backend"
echo.

REM Step 5: Rename branch
echo Renaming branch to 'main'...
call git branch -M main
echo.

REM Step 6: Add remote
echo Adding GitHub remote...
call git remote add origin https://github.com/dilshankavishkasampath00/ConvertIQ.git 2>nul
echo.

REM Step 7: Push to GitHub
echo Pushing to GitHub...
call git push -u origin main
echo.

echo ==========================================
echo Repository setup complete!
echo ==========================================
echo.
echo Repository URL: https://github.com/dilshankavishkasampath00/ConvertIQ
echo.
echo Next steps:
echo   1. Read QUICK_START.md for deployment instructions
echo   2. Deploy frontend to Vercel
echo   3. Deploy backend to Render
echo   4. Connect them via environment variables
echo.
pause
