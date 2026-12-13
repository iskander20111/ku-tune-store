Set WshShell = CreateObject("WScript.Shell")
WshShell.Run "python -m http.server 8080", 0, False
WshShell.Run "http://localhost:8080", 0, False
