@echo off
cd /d "%~dp0"
echo Starting DataBridge local full-stack workspace...
if not exist ".venv\Scripts\python.exe" python -m venv .venv
if errorlevel 1 goto fail
".venv\Scripts\python.exe" -m pip install -r requirements.txt
if errorlevel 1 goto fail
echo Open http://127.0.0.1:8000 in your browser.
".venv\Scripts\python.exe" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
goto end
:fail
echo Setup failed. Check Python installation and network, then try again.
pause
:end
