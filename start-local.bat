@echo off
setlocal
cd /d "%~dp0"
title MedImpact Global - local server

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js is not installed. Install the LTS version from https://nodejs.org
  echo  then run this file again.
  echo.
  pause
  exit /b 1
)

if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo  Created .env from .env.example. Opening it - set MONGODB_URI and JWT_SECRET, save, then run this file again.
  notepad ".env"
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo  Installing packages ^(first run only, needs internet^) ...
  call npm install --omit=dev
  if errorlevel 1 (
    echo  npm install failed.
    pause
    exit /b 1
  )
)

echo  Preparing the database ^(safe to repeat; never overwrites your content^) ...
call node database\seed\seed.js
if errorlevel 1 (
  echo.
  echo  Could not reach MongoDB. Make sure MongoDB is running ^(or that MONGODB_URI in .env is correct
  echo  and your IP is allowed in Atlas^), then run this file again.
  echo.
  pause
  exit /b 1
)

echo.
echo  Starting the server. Website: http://localhost:3000   Admin: http://localhost:3000/admin/
echo  Press Ctrl+C in this window to stop it.
echo.
start "" cmd /c "timeout /t 4 >nul & start http://localhost:3000"
call npm start
pause
