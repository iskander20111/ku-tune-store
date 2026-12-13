import subprocess
import sys
import time
import threading
import re
import webbrowser
import os

PORT = 9876
server_dir = os.path.dirname(os.path.abspath(__file__))

def run_server():
    os.chdir(server_dir)
    subprocess.run([sys.executable, "server.py"])

# Start local server in thread
t = threading.Thread(target=run_server, daemon=True)
t.start()
time.sleep(1.5)

print("[*] Запускаем стабильный туннель Pinggy (без ошибок 1033)...")

# SSH command for Pinggy (port 443, bypasses all blocks)
cmd = ["ssh", "-o", "StrictHostKeyChecking=no", "-p", "443", "-R0:localhost:9876", "a.pinggy.io"]

p = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding='utf-8', errors='ignore')

# Send 'yes' if prompt asks
try:
    p.stdin.write("yes\n")
    p.stdin.flush()
except:
    pass

url_found = None
for i in range(30):
    line = p.stdout.readline()
    if not line:
        break
    print(line.strip())
    # Look for http/https URL in pinggy output
    match = re.search(r'https?://[a-zA-Z0-9.-]+\.pinggy\.(link|free|site)', line)
    if match:
        url_found = match.group(0)
        break
    match2 = re.search(r'https?://[^\s]+', line)
    if match2 and ('pinggy' in match2.group(0) or 'free.bee' in match2.group(0)):
        url_found = match2.group(0)
        break

if url_found:
    print(f"\n[+] ТВОЙ САЙТ В ИНТЕРНЕТЕ: {url_found}\n")
    webbrowser.open(url_found)
    try:
        import tkinter as tk
        root = tk.Tk()
        root.withdraw()
        root.clipboard_clear()
        root.clipboard_append(url_found)
        root.update()
        print("[+] Ссылка скопирована в буфер обмена!")
    except Exception as e:
        print("Не удалось скопировать в буфер:", e)
else:
    print("[-] Не удалось поймать ссылку Pinggy автоматически. Смотри вывод выше.")

# Keep tunnel alive
try:
    for line in iter(p.stdout.readline, ''):
        print(line.strip())
except KeyboardInterrupt:
    p.terminate()
