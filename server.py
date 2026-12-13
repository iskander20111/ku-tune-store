import http.server
import socketserver
import os

PORT = 9876
DIRECTORY = r"C:\Users\HOME\Desktop\KU_Tune_Store"

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print(f"Server serving at port {PORT}")
    httpd.serve_forever()
