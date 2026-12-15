@echo off
cd /d "%~dp0"
call onec-settings.bat
set "ONEC_ENABLED=true"
cd backend
call gradlew.bat bootRun
pause
