
Set WshShell = CreateObject("WScript.Shell")
strShortcut = "C:\Users\HOME\Desktop\KU_TUNE_STORE.lnk"
Set oShellLink = WshShell.CreateShortcut(strShortcut)
oShellLink.TargetPath = "C:\Users\HOME\Desktop\KU_Tune_Store\KU_TUNE_STORE.bat"
oShellLink.WorkingDirectory = "C:\Users\HOME\Desktop\KU_Tune_Store"
oShellLink.Description = "KU TUNE STORE - Public Server & Tunnel"
oShellLink.Save
