; Bill Desk installer: installs for the current Windows user only, no administrator rights needed.
; Data and sign-ins live in %APPDATA%\Bill Desk and are kept when Bill Desk is updated or removed.
Unicode true
!include "MUI2.nsh"
!ifndef VERSION
  !error "Pass /DVERSION=x.y.z"
!endif
Name "Bill Desk"
OutFile "..\dist\Bill-Desk-Setup-${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\Bill Desk"
RequestExecutionLevel user
SetCompressor /SOLID lzma
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "Bill Desk"
VIAddVersionKey "FileDescription" "Bill Desk installer"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "Household"
!define UNINST "Software\Microsoft\Windows\CurrentVersion\Uninstall\BillDesk"
!define MUI_ICON "..\icon\icon.ico"
!define MUI_UNICON "..\icon\icon.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\Bill Desk.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Open Bill Desk"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

; Bill Desk's files are free only once every part of it has exited, not just its window. A running file can't be
; opened for writing, so each one is tried. Sets $2 to 1 if any is still in use.
!macro TryFile F ID
  IfFileExists "${F}" 0 free_${ID}
  ClearErrors
  FileOpen $4 "${F}" a
  IfErrors used_${ID}
  FileClose $4
  Goto free_${ID}
  used_${ID}:
  StrCpy $2 1
  free_${ID}:
!macroend
Function InUse
  StrCpy $2 0
  FindWindow $0 "" "Bill Desk"
  StrCmp $0 0 +2
  StrCpy $2 1
  !insertmacro TryFile "$INSTDIR\Bill Desk.exe" exe
  !insertmacro TryFile "$INSTDIR\resources\edge\edgeview.exe" edge
FunctionEnd

; Written for Bill Desk to show the next time it opens, when an update from inside the app didn't install
Function SayFailed
  CreateDirectory "$APPDATA\Bill Desk"
  FileOpen $4 "$APPDATA\Bill Desk\update-result.txt" w
  FileWrite $4 "$5"
  FileClose $4
FunctionEnd

Function .onInit
  ; An update from inside the app runs this silently while Bill Desk closes itself. Wait up to a minute for every
  ; part of it to exit. If it doesn't, change nothing, reopen the version that's installed, and say why.
  IfSilent 0 ask
  StrCpy $1 0
  wait:
  Call InUse
  StrCmp $2 0 done
  IntOp $1 $1 + 1
  IntCmp $1 120 giveup 0 giveup
  Sleep 500
  Goto wait
  giveup:
  StrCpy $5 "Bill Desk ${VERSION} wasn't installed because Bill Desk was still running. Nothing was changed. Try the update again."
  Call SayFailed
  Exec '"$INSTDIR\Bill Desk.exe"'
  Abort
  ask:
  ; Bill Desk has to be closed so its files can be replaced
  Call InUse
  StrCmp $2 0 done
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Close Bill Desk first, then choose Retry. If it's already closed, wait a few seconds: it may still be finishing." IDRETRY ask
  Abort
  done:
FunctionEnd

Function .onInstFailed
  IfSilent 0 +3
  StrCpy $5 "Bill Desk ${VERSION} didn't finish installing. Run Bill-Desk-Setup-${VERSION}.exe from the release page to repair it."
  Call SayFailed
FunctionEnd

Section "Bill Desk"
  SetOutPath "$INSTDIR"
  ; replace the program files from an older version, keep nothing stale
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  File /r "..\dist\win-unpacked\*.*"
  WriteUninstaller "$INSTDIR\Uninstall Bill Desk.exe"
  CreateShortcut "$SMPROGRAMS\Bill Desk.lnk" "$INSTDIR\Bill Desk.exe"
  CreateShortcut "$DESKTOP\Bill Desk.lnk" "$INSTDIR\Bill Desk.exe"
  WriteRegStr HKCU "${UNINST}" "DisplayName" "Bill Desk"
  WriteRegStr HKCU "${UNINST}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINST}" "Publisher" "Household"
  WriteRegStr HKCU "${UNINST}" "DisplayIcon" "$INSTDIR\Bill Desk.exe"
  WriteRegStr HKCU "${UNINST}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINST}" "UninstallString" '"$INSTDIR\Uninstall Bill Desk.exe"'
  WriteRegDWORD HKCU "${UNINST}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST}" "NoRepair" 1
  ; have Windows redraw the shortcuts, so an updated icon shows without signing out
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
  ; after an update from inside the app, open Bill Desk again
  IfSilent 0 +2
  Exec '"$INSTDIR\Bill Desk.exe"'
SectionEnd

Section "Uninstall"
  Delete "$SMPROGRAMS\Bill Desk.lnk"
  Delete "$DESKTOP\Bill Desk.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UNINST}"
  ; %APPDATA%\Bill Desk (the connection to your server and saved sign-ins) is left in place on purpose
SectionEnd
