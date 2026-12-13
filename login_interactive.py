import subprocess, os
proj_dir = r"C:\Users\HOME\Desktop\KU_Tune_Store"
os.chdir(proj_dir)
gh_exe = os.path.join(proj_dir, "gh_bin", "bin", "gh.exe")
git_exe = os.path.join(proj_dir, "git", "cmd", "git.exe")
os.environ["PATH"] = os.path.dirname(git_exe) + ";" + os.environ.get("PATH", "")

print("=== АВТОРИЗАЦИЯ В GITHUB ===")
print("Сейчас откроется браузер или появится код для входа.")
subprocess.run([gh_exe, "auth", "login", "--web", "--git-protocol", "https"])

print("\nПроверяем статуса авторизации...")
res = subprocess.run([gh_exe, "auth", "status"], capture_output=True, text=True)
print(res.stdout)
print(res.stderr)

if "Logged in" in res.stdout or "Logged in" in res.stderr:
    print("\nУСПЕШНО АВТОРИЗОВАН! Создаем репозиторий и деплоим...")
    if not os.path.exists(".git"):
        subprocess.run([git_exe, "init"])
        subprocess.run([git_exe, "branch", "-M", "main"])
    subprocess.run([git_exe, "add", "."])
    subprocess.run([git_exe, "commit", "-m", "Initial commit"])
    
    repo_name = "ku-tune-store"
    subprocess.run([gh_exe, "repo", "create", repo_name, "--public", "--source=.", "--push", "--remote=origin"])
    subprocess.run([gh_exe, "repo", "edit", "--default-branch", "main"])
    subprocess.run([gh_exe, "page", "set", "--branch", "main", "--path", "/"])
    print("\nГОТОВО! Сайт опубликован!")
else:
    print("\nНе удалось подтвердить авторизацию.")

input("Нажми Enter для закрытия...")
