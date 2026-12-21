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
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\Bill Desk.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Open Bill Desk"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Function .onInit
  ; Bill Desk has to be closed so its files can be replaced. An update from inside the app runs this silently
  ; while Bill Desk closes itself, so wait for it (up to 30 seconds) instead of asking.
  IfSilent 0 check
  StrCpy $1 0
  wait:
  FindWindow $0 "" "Bill Desk"
  StrCmp $0 0 done
  IntOp $1 $1 + 1
  IntCmp $1 60 giveup 0 giveup
  Sleep 500
  Goto wait
  giveup:
  Abort
  check:
  FindWindow $0 "" "Bill Desk"
  StrCmp $0 0 done
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Close Bill Desk first, then choose Retry." IDRETRY check
  Abort
  done:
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
