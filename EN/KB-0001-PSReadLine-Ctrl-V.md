# Ctrl+V won’t paste in Windows PowerShell with a Russian keyboard layout

## Problem

If you start Windows PowerShell with the Russian keyboard layout, Ctrl+V may fail to paste copied text.

## Solution

1. Go to **Start**, type **Windows PowerShell** and open the app without administrator rights. Start it normally without `-NoProfile`. Stop if startup shows errors or your organization manages your settings.
2. Copy the entire block. In PowerShell, right-click after `>`, choose **Paste** if prompted and press **Enter**. The command saves the **Ctrl+м** binding in your profile and backs up any existing profile file.

   ```powershell
   & {
       $ErrorActionPreference = 'Stop'
       if ((Get-ExecutionPolicy) -in 'Restricted','AllSigned') { throw 'Profile blocked' }
       Get-Command PSReadLine\Set-PSReadLineKeyHandler | Out-Null
       $line = 'Set-PSReadLineKeyHandler -Chord ("Ctrl+" + [char]0x043C) -Function Paste'
       if (Test-Path -LiteralPath $PROFILE) {
           $text = [string](Get-Content -LiteralPath $PROFILE -Raw)
           $null = [scriptblock]::Create($text)
           if ($text -split '\r?\n' -contains $line) { 'Already added'; return }
           if ($text -match 'SIG # Begin signature block|Ctrl\+\u043C|0x043C') { throw 'Check profile' }
           Copy-Item -LiteralPath $PROFILE -Destination "$PROFILE.$([guid]::NewGuid()).bak"
       } else {
           [IO.Directory]::CreateDirectory((Split-Path $PROFILE)) | Out-Null
       }
       Add-Content -LiteralPath $PROFILE -Value ("`r`n" + $line)
       'Added'
   }
   ```

   Wait for `Added` or `Already added`. Stop on errors. Leave Windows security policy unchanged.
3. Close and reopen PowerShell. Copy the word **sample** with **Ctrl+C**. In PowerShell, select Russian with **Win+Space** and press **Ctrl+V**. You should see “sample”. Press **Esc** to clear the line.
