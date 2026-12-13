@echo off
chcp 65001 >nul
title KU TUNE STORE Server
cd /d "C:\Users\HOME\Desktop\KU_Tune_Store"
start "" http://www.KuTuneStore.ru
python server.py
pause
