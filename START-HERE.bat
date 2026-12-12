@echo off
title Loki's Cookies - keep this window open
cd /d "%~dp0"
if exist "Lokis_Cookies_Phase2\server.js" cd "Lokis_Cookies_Phase2"
if not exist "server.js" (
  echo.
  echo  I can't find server.js. Please unzip the whole folder first,
  echo  then double-click START-HERE.bat inside it.
  echo.
  pause
  exit /b
)

where node >nul 2>nul
if errorlevel 1 goto nonode

if exist ".env" goto run
echo.
echo  ================================================
echo   FIRST TIME SETUP
echo  ================================================
echo.
echo  Choose a password for the kitchen page (admin).
echo  You will need it to see orders. Write it down.
echo.
:askpw
set "PW="
set /p "PW=  Type a password and press Enter: "
if not defined PW goto askpw
copy /y ".env.example" ".env" >nul
powershell -NoProfile -Command "(Get-Content .env) | ForEach-Object { if ($_ -like 'ADMIN_PASSWORD=*') { 'ADMIN_PASSWORD=' + $env:PW } else { $_ } } | Set-Content .env"
echo.
echo  Password saved.

:run
cls
echo.
echo  ================================================
echo    LOKI'S COOKIES IS RUNNING
echo  ================================================
echo.
echo    Shop:          http://localhost:3000
echo    Kitchen page:  http://localhost:3000/admin.html
echo.
echo    Your browser will open the shop in a moment.
echo.
echo    KEEP THIS WINDOW OPEN while you use the site.
echo    To stop: close this window.
echo  ================================================
echo.
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:3000"
node server.js
echo.
echo  The server stopped. If you see an error above, take a screenshot of it.
echo.
pause
exit /b

:nonode
echo.
echo  ================================================
echo   ONE MORE THING TO INSTALL: Node.js
echo  ================================================
echo.
echo  Your browser will open the Node.js website.
echo   1. Click the big download button (LTS version).
echo   2. Open the file you downloaded and click Next until it finishes.
echo   3. Double-click START-HERE.bat again.
echo.
start "" https://nodejs.org/
pause
