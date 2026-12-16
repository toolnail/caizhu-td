@echo off
chcp 65001 >nul
cd /d "%~dp0"
where.exe node >nul 2>&1
if errorlevel 1 (
  echo 未找到 Node.js。请先安装 Node.js 18 或更新版本，或直接打开 docs\index.html 用房间码联机。
  pause
  exit /b 1
)
if not exist "docs\index.html" (
  node rebuild.cjs
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
node server.cjs
if errorlevel 1 pause
