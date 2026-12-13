import os
import subprocess
import time
import sys
import re

store_dir = r"C:\Users\HOME\Desktop\KU_Tune_Store"
os.chdir(store_dir)

print("=== KU TUNE STORE STARTING ===")

# 1. Kill old processes on port 9876 or python/cloudflared
subprocess.run("taskkill /f /im cloudflared.exe", shell=True, capture_output=True)
# Убиваем только python скрипты сервера, не трогая главного агента если он под другим именем
try:
    import psutil
    for proc in psutil.process_iter(['pid', 'name', 'cmdline']):
        try:
            cmd = " ".join(proc.info['cmdline'] or [])
            if "server.py" in cmd or "start_store.py" in cmd:
                if proc.pid != os.getpid():
                    proc.kill()
        except Exception:
            pass
except ImportError:
    pass

time.sleep(1)

# 2. Start server.py
server_log = open("server.log", "w", encoding='utf-8')
server_proc = subprocess.Popen([sys.executable, "server.py"], stdout=server_log, stderr=subprocess.STDOUT)
print("[+] Локальный сервер запущен на порту 9876")

# 3. Start cloudflared tunnel
tunnel_log_path = os.path.join(store_dir, "tunnel.log")
tunnel_log = open(tunnel_log_path, "w", encoding='utf-8')
cf_proc = subprocess.Popen(
    ["cloudflared", "tunnel", "--url", "http://127.0.0.1:9876", "--protocol", "http2"],
    stdout=subprocess.PIPE,
    stderr=subprocess.STDOUT,
    text=True,
    encoding='utf-8',
    errors='ignore'
)
print("[+] Поднимаем публичный туннель Cloudflare...")

public_url = None
start_time = time.time()

while time.time() - start_time < 25:
    line = cf_proc.stdout.readline()
    if line:
        tunnel_log.write(line)
        tunnel_log.flush()
        print(line.strip())
        match = re.search(r'https://[a-zA-Z0-9\-]+\.trycloudflare\.com', line)
        if match:
            public_url = match.group(0)
            break

if public_url:
    print(f"\\n==============================================")
    print(f" СУПЕР! САЙТ ДОСТУПЕН ПО ВСЕМУ МИРУ:")
    print(f" {public_url}")
    print(f"==============================================\\n")
    
    # Копируем в буфер обмена
    try:
        subprocess.run(f'echo {public_url}| clip', shell=True)
        print("[+] Ссылка скопирована в буфер обмена (Ctrl+V)!")
    except Exception:
        pass
        
    # Открываем в браузере
    import webbrowser
    webbrowser.open(public_url)
else:
    print("[-] Не удалось поймать ссылку Cloudflare за 25 секунд. Но туннель может работать, проверь tunnel.log")

print("\\n[!] Сервер и туннель запущены. Не закрывай это окно!")
try:
    server_proc.wait()
except KeyboardInterrupt:
    server_proc.terminate()
    cf_proc.terminate()
