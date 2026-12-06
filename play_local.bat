@echo off
cd /d "%~dp0"
echo Starting Silksong HD (WebGL2 + WASM ready) at http://localhost:8080 ...
start "" "http://localhost:8080"
node local_server.js
pause
