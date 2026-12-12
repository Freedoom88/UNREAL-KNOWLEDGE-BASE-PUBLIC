# Fix Ctrl+V Not Working in Windows PowerShell with Russian Keyboard Layout — PSReadLine Workaround

**UNREAL-KB-0001** · Research date 2026-12-12 · [Русский](../RU/KB-0001-PSReadLine-Ctrl-V.md)

## Problem

When Windows PowerShell starts with the Russian layout active, Ctrl+V may stop pasting. An extra key binding restored paste without disabling PSReadLine in one tested session.

## Symptoms

The issue occurred on two computers. To check yours, copy a short word without a newline, start Windows PowerShell with the Russian layout and press Ctrl+V at an empty prompt. Check whether the word appears. Clear the line without executing it.

## Test environment

Detailed testing took place on a Xiaomi Redmi Book Pro 15 2023 running Windows PowerShell, initially with PSReadLine 2.0.0, then 2.4.5.

## Diagnostics

Check the loaded version and available bindings. If the first command returns nothing or the second fails, stop and check whether this host loads PSReadLine.

```powershell
Get-Module PSReadLine
Get-PSReadLineKeyHandler -Bound
```

## Confirmed findings

- The Windows console settings were correct and Ctrl+V was bound to Paste.
- Updating to 2.4.5 did not help.
- Removing PSReadLine restored paste. Importing it again reproduced the issue.

## Session workaround

Check for an existing custom binding first. If you need it, keep it and stop here. Otherwise enter the command and repeat the word test.

```powershell
Set-PSReadLineKeyHandler -Chord 'Ctrl+м' -Function Paste
```

Use lowercase Cyrillic **м** (U+043C), the letter on the physical V key in the Russian layout. If paste is unavailable, type the Unicode version below manually.

## Persistent configuration · PENDING

Run these checks in the target Windows PowerShell host. If policy blocks profiles, use the session command. Leave policy unchanged. For signed or managed profiles, ask the administrator to review and sign any change. Editing invalidates an existing signature.

```powershell
Get-ExecutionPolicy -List
$PROFILE
Test-Path -LiteralPath $PROFILE -PathType Leaf
```

If allowed, run the following once. It backs up an existing file or creates a missing profile. On any error, stop. Keep the printed backup path.

```powershell
if (Test-Path -LiteralPath $PROFILE) {
    $backup = "$PROFILE.$([guid]::NewGuid()).bak"
    Copy-Item -LiteralPath $PROFILE -Destination $backup -ErrorAction Stop
    $backup
} else {
    $dir = Split-Path -Parent $PROFILE
    if (-not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Path $dir -ErrorAction Stop
    }
    New-Item -ItemType File -Path $PROFILE -ErrorAction Stop
}
```

Open the file at `$PROFILE` in a text editor. Search for `0x043C`, `Ctrl+м` and other key handlers, including in sourced files. Skip equivalent bindings and resolve conflicts first. Append this block **once** after module setup, preserving the existing text and encoding. The character code avoids Cyrillic encoding problems.

```powershell
if (Get-Command PSReadLine\Set-PSReadLineKeyHandler -ErrorAction SilentlyContinue) {
    Set-PSReadLineKeyHandler -Chord ("Ctrl+" + [char]0x043C) -Function Paste
}
```

Restart normally with Russian active. Check for startup errors and repeat the word test in both layouts. Repeat after starting with English active.

## Rollback

For a session change, close the shell. For persistence, remove just the added block and restart. Compare with the backup before restoring so you keep later edits. If you created the profile solely for this test, you may remove it once empty.

## Test results

Check | Result
--- | ---
Laptop, current session | PASS
Profile after restart | PENDING
Profile in both layouts | PENDING
Desktop workaround | PENDING

## Limitations

This workaround leaves PSReadLine source unchanged. Results in other hosts, layouts and versions may vary. The underlying cause was not established here.

## Sources

- [Freedoom88 · Ctrl+V](https://github.com/PowerShell/PSReadLine/issues/1393#issuecomment-7647991667)
- [PSReadLine #1393 · Ctrl+C](https://github.com/PowerShell/PSReadLine/issues/1393)
- [PSReadLine #1442 · Ctrl+R](https://github.com/PowerShell/PSReadLine/issues/1442)

## Revision history

2026-12-12 · Initial session results and proposed profile procedure.
