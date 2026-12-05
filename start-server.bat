@echo off
cd /d "%~dp0"
echo Starting Blessy Portfolio Live Server on http://127.0.0.1:8765 ...
python server.py --open
pause
