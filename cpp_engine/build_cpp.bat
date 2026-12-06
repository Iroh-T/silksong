@echo off
cd /d "%~dp0"
echo Compiling sim.cpp -> sim.wasm + sim.js ...
where emcc >nul 2>nul
if errorlevel 1 (
    echo [ERROR] emcc (Emscripten) not found in PATH!
    echo Either install emsdk locally OR just push sim.cpp to GitHub - GitHub Actions builds .wasm automatically!
    pause
    exit /b 1
)
emcc sim.cpp -O3 -std=c++17 ^
  -s WASM=1 ^
  -s MODULARIZE=1 ^
  -s EXPORT_NAME="SilksongCppModule" ^
  -s ALLOW_MEMORY_GROWTH=1 ^
  -s ENVIRONMENT=web ^
  -s EXPORTED_RUNTIME_METHODS="['HEAPF32']" ^
  -o sim.js
if errorlevel 1 (
    echo [ERROR] Compilation failed!
    pause
    exit /b 1
)
echo [OK] Compiled sim.wasm + sim.js successfully!
pause
