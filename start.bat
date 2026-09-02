@echo off
cd /d "%~dp0"
if exist "run.py" (
    python run.py
) else if exist "OneTouch-main\run.py" (
    python OneTouch-main\run.py
) else (
    cd backend && python -m uvicorn main:app --port 8001
)
pause
