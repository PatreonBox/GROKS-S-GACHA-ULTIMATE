@echo off
setlocal
cd /d "%~dp0"
title GD Kingdom - Private playtest
echo Starting GD Kingdom on this computer...
echo Keep this window open while you play. Press Ctrl+C to stop.
echo.
if not exist "runtime\node.exe" goto fromsource
"runtime\node.exe" "scripts\preview.mjs"
goto finished

:fromsource
if not exist "node_modules\esbuild" call npm ci
if errorlevel 1 goto finished
call npm run preview

:finished
if errorlevel 1 pause
endlocal
