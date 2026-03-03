@echo off
echo ========================================
echo   Setup Local MongoDB for Render
echo ========================================
echo.

echo Step 1: Checking MongoDB status...
sc query MongoDB | find "RUNNING"
if %errorlevel% == 0 (
    echo [OK] MongoDB is running
) else (
    echo [ERROR] MongoDB is not running
    echo Please start MongoDB service
    pause
    exit
)

echo.
echo Step 2: MongoDB Configuration
echo.
echo Please edit MongoDB config file:
echo Location: C:\Program Files\MongoDB\Server\7.0\bin\mongod.cfg
echo.
echo Change:
echo   net:
echo     bindIp: 127.0.0.1
echo.
echo To:
echo   net:
echo     bindIp: 0.0.0.0
echo.
echo Then restart MongoDB:
echo   net stop MongoDB
echo   net start MongoDB
echo.
pause

echo.
echo Step 3: Download ngrok
echo.
echo 1. Go to: https://ngrok.com/download
echo 2. Download Windows version
echo 3. Extract to C:\ngrok
echo 4. Sign up at https://ngrok.com
echo 5. Get your auth token
echo.
pause

echo.
echo Step 4: Configure ngrok
echo.
set /p NGROK_TOKEN="Enter your ngrok auth token: "
cd C:\ngrok
ngrok config add-authtoken %NGROK_TOKEN%
echo [OK] ngrok configured
echo.
pause

echo.
echo Step 5: Start ngrok tunnel
echo.
echo Starting ngrok on port 27017...
echo.
echo IMPORTANT: Keep this window open!
echo Copy the forwarding address (e.g., 0.tcp.ngrok.io:12345)
echo.
pause
start cmd /k "cd C:\ngrok && ngrok tcp 27017"

echo.
echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Copy the ngrok forwarding address
echo 2. Your MongoDB URI will be:
echo    mongodb://0.tcp.ngrok.io:PORT/attendance_app
echo.
echo 3. Deploy to Render with this URI
echo.
pause
