# Не работает Ctrl+V в Windows PowerShell при русской раскладке

## Проблема

Если запустить Windows PowerShell с русской раскладкой, Ctrl+V может не вставлять скопированный текст.

## Решение

1. Нажмите **Пуск**, введите **Windows PowerShell** и откройте приложение без прав администратора. Запускайте его обычным способом, без `-NoProfile`. Если при запуске есть ошибки или настройки управляются организацией, остановитесь.
2. Скопируйте весь блок. В PowerShell щёлкните правой кнопкой мыши после `>`, при необходимости выберите **Вставить** и нажмите **Enter**. Команда сохранит настройку **Ctrl+м** в вашем профиле и создаст копию существующего файла.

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

   Дождитесь `Added` (добавлено) или `Already added` (уже есть). При ошибке остановитесь. Не меняйте политику безопасности Windows.
3. Закройте PowerShell и откройте его снова. Скопируйте слово **проверка** через **Ctrl+C**. В PowerShell выберите русскую раскладку через **Win+Пробел** и нажмите **Ctrl+V**. Должно появиться слово «проверка». Нажмите **Esc**, чтобы очистить строку.
