# Ctrl+V won’t paste in Windows PowerShell with a Russian keyboard layout

## Problem

If you start Windows PowerShell with the Russian keyboard layout, Ctrl+V may fail to paste copied text.

## Solution

1. Go to the Windows PowerShell window where paste stopped working. If you closed it, click **Start**, type **Windows PowerShell** and open the app. You don’t need administrator rights.
2. Click the copy button beside the command. In PowerShell, right-click after the `>` sign. If a menu appears, choose **Paste**.

   ```powershell
   Set-PSReadLineKeyHandler -Chord 'Ctrl+м' -Function Paste
   ```

   If the command doesn’t appear, type it manually. For **м** after the plus sign, use **Win+Space** to select Russian and press **V**. Use the English layout for the rest.
3. Press **Enter**. A new line ending in `>` appears. The command changes what **Ctrl+м** does only until you close this window.
4. Select the word **sample** here and press **Ctrl+C**. In PowerShell, use **Win+Space** to select Russian and press **Ctrl+V**. If the word appears, paste works. Press **Esc** to clear the line.
