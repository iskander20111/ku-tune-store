@echo off
cd /d "C:\Users\HOME\Desktop\KU_Tune_Store"
start /b python server.py
timeout /t 2 >nul
start http://localhost:8080
exit
