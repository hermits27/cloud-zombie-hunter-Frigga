@echo off
rem Starts Cloud Zombie Hunter on Windows: database, API and website.
setlocal
cd /d "%~dp0"
title Cloud Zombie Hunter

node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>20||(a===20&&b>=19)?0:1)"
if errorlevel 1 (
  echo Node.js 20.19 or newer is needed. With nvm, run: nvm install 22, then: nvm use 22
  goto failed
)

if not exist "server\.env" copy "server\.env.example" "server\.env" >nul

rem Start MongoDB only when the settings use the local one and it is not running.
findstr /c:"127.0.0.1:27017" "server\.env" >nul
if errorlevel 1 goto install
node -e "require('net').connect(27017,'127.0.0.1').on('connect',()=>process.exit(0)).on('error',()=>process.exit(1))"
if not errorlevel 1 goto install

set "MONGOD="
for /d %%V in ("%ProgramFiles%\MongoDB\Server\*") do if exist "%%V\bin\mongod.exe" set "MONGOD=%%V\bin\mongod.exe"
if not defined MONGOD (
  echo MongoDB was not found. Install it, or put a MongoDB Atlas address in server\.env
  goto failed
)
if not exist ".local-db" mkdir ".local-db"
echo Starting MongoDB...
start "MongoDB - keep this open" /min "%MONGOD%" --dbpath "%CD%\.local-db" --bind_ip 127.0.0.1

:install
if exist "node_modules" if exist "server\node_modules" if exist "client\node_modules" goto run
echo Installing packages. This happens only the first time.
call npm run install:all
if errorlevel 1 goto failed

:run
echo.
echo The app will open at http://localhost:5173
echo Keep this window open. Press Ctrl+C to stop.
echo.
start "" /min cmd /c "timeout /t 8 /nobreak >nul & start http://localhost:5173"
call npm run dev

:failed
echo.
echo The app has stopped. If there is an error above, take a screenshot of it.
pause
