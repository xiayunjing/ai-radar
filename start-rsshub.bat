@echo off
REM Start local RSSHub on port 1200 using the project-private Node 26 runtime.
setlocal
set "ROOT=%~dp0"
set "PATH=%ROOT%tools\node-v26.14.0-win-x64;%ROOT%tools\pnpm-home;%PATH%"
set "PORT=1200"
set "NODE_ENV=dev"
set "NODE_OPTIONS=--max-http-header-size=32768"
cd /d "%ROOT%RSSHub"
echo [rsshub] starting on http://127.0.0.1:%PORT%
call pnpm dev
