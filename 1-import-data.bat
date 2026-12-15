@echo off
cd /d "%~dp0"
call onec-settings.bat
py tools\onec_import_demo.py
if errorlevel 1 goto end
py tools\onec_smoke_test.py
:end
pause
