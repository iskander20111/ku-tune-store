@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo [*] Запуск KU TUNE STORE...
start /b python server.py
timeout /t 2 >nul
echo [*] Поднимаем публичный туннель Serveo...
echo [*] Ссылка появится в окне ниже (скопируй её или она скопируется в буфер):
ssh -o StrictHostKeyChecking=accept-new -R 80:localhost:9876 serveo.net
pause
