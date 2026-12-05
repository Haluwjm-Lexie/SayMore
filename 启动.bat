@echo off
cd /d "%~dp0"
netstat -ano | findstr ":4310" | findstr "LISTENING" >nul
if %errorlevel%==0 (
    start "" "http://localhost:4310"
    exit /b
)
title SayMore Demo
if not exist node_modules (
    echo Installing dependencies, please wait...
    call npm install
    if errorlevel 1 (
        pause
        exit /b 1
    )
)
start "" cmd /c "ping -n 6 127.0.0.1 >nul & start http://localhost:4310"
call npm run dev
