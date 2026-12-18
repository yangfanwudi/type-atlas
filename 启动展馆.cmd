@echo off
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  start "" "%~dp0dist\offline.html"
  exit /b 0
)
node serve.cjs --open
if errorlevel 1 pause
