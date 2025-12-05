Set objShell = CreateObject("WScript.Shell")
Set objFSO = CreateObject("Scripting.FileSystemObject")

' Get the directory where this script is located
strScriptDir = objFSO.GetParentFolderName(WScript.ScriptFullName)

' Change to script directory
objShell.CurrentDirectory = strScriptDir

' Create a cmd window and run the startup
strCommand = "cmd.exe /K npm run electron-dev"

' Show notification
objShell.Popup "Tristone Construction Services is starting..." & vbCrLf & vbCrLf & "A window will open shortly.", 3, "Tristone - Starting", 0

' Execute the command
objShell.Run strCommand, 1, False
