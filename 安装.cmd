@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul 2>nul

set "HERE=%~dp0"
if "%HERE:~-1%"=="\" set "HERE=%HERE:~0,-1%"

echo.
echo ============================================================
echo   dsh-laterano-splash (众生行记 DSH 启动界面动画) 安装
echo ============================================================
echo   插件目录：%HERE%
echo.

where dsh >nul 2>nul
if errorlevel 1 (
  echo [x] 找不到 dsh 命令。请先安装：npm i -g @deepseek-ai/dsh
  pause
  exit /b 1
)

set "HAS_WEB="
set "HAS_DESKTOP="
if exist "%USERPROFILE%\.dsh\profiles\web\package.json" set "HAS_WEB=1"
if exist "%USERPROFILE%\.dsh\profiles\desktop\package.json" set "HAS_DESKTOP=1"

if not defined HAS_WEB if not defined HAS_DESKTOP (
  echo [!] 未检测到已初始化的 DSH profile。
  echo     请先打开一次 DeepSeek Harness Desktop 并完全退出后再运行本脚本。
  pause
  exit /b 0
)

if defined HAS_WEB (
  echo [*] 正在安装到 web profile ...
  call dsh plugin --profile web add "%HERE%"
)
if defined HAS_DESKTOP (
  echo [*] 正在安装到 desktop profile（请确保桌面端已完全退出）...
  call dsh plugin --profile desktop add "%HERE%"
)

echo.
echo ============================================================
echo   安装完成！重新打开 DSH 即可看到启动动画。
echo   设置入口：DSH 设置 -^>「众生行记启动页」
echo   卸载命令：dsh plugin --profile desktop remove dsh-laterano-splash
echo ============================================================
echo.
pause
