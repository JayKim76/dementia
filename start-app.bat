@echo off
title Dementia App Launcher
echo ==========================================
echo    Dementia Prevention App Launcher
echo ==========================================
echo.
echo [1/3] Updating dependencies...
call npm install
echo.
echo [2/3] Building application for production...
call npm run build
echo.
echo [3/3] Starting server...
echo.
echo    The game will be available at: http://localhost:3000
echo    (Press Ctrl+C to stop)
echo.
call npm start
pause
