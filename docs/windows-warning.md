# "Windows protected your PC"

Windows shows this warning for programs that aren't code-signed and haven't been downloaded by many people yet. Bill Desk releases aren't code-signed.

To run the installer:

- choose **More info**, then **Run anyway**, or
- before running it, right-click the downloaded file, choose **Properties**, tick **Unblock**, and choose **OK**.

Before you do either, you can check that the file is the one published here. Compare its checksum with `SHA256SUMS.txt` on the release page:

```powershell
Get-FileHash .\Bill-Desk-Setup-<version>.exe -Algorithm SHA256
```

Code signing wouldn't remove the warning straight away either. Microsoft's own guidance is that newly signed programs still show it until they build up download history.
