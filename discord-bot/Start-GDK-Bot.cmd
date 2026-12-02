@echo off
setlocal
cd /d "%~dp0" || exit /b 1

if not exist "package-lock.json" (
    echo Extract the full GDK Kingdom bot ZIP before running this file.
    pause
    exit /b 1
)

if not exist ".env" (
    echo Set up your .env in this folder first. See README.md.
    pause
    exit /b 1
)

if not exist "node_modules\discord.js\package.json" (
    call npm ci
    if errorlevel 1 (
        pause
        exit /b 1
    )
)

call npm start
pause
